CREATE TYPE public.app_role AS ENUM ('admin', 'client');

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users read own role" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users read own profile, admins read all" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Certificates
CREATE SEQUENCE public.certificate_number_seq START 11;

CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL DEFAULT '' UNIQUE,
  holder_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  holder_name text NOT NULL,
  title text NOT NULL,
  issuer text NOT NULL,
  issued_at date NOT NULL DEFAULT current_date,
  expires_at date,
  revoked boolean NOT NULL DEFAULT false,
  revoked_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT certificates_expiry_after_issue CHECK (expires_at IS NULL OR expires_at > issued_at)
);
CREATE INDEX certificates_holder_id_idx ON public.certificates (holder_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Holders read own certificates, admins read all" ON public.certificates
  FOR SELECT TO authenticated
  USING (holder_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins issue certificates" ON public.certificates
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins update certificates" ON public.certificates
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete certificates" ON public.certificates
  FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Certificate number: VS-<year issued>-<running number, 4 digits>
CREATE OR REPLACE FUNCTION public.set_certificate_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF coalesce(NEW.code, '') = '' THEN
    NEW.code := 'VS-' || to_char(NEW.issued_at, 'YYYY') || '-' ||
      lpad(nextval('public.certificate_number_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_certificate_code() FROM public, anon, authenticated;
CREATE TRIGGER certificates_set_code
  BEFORE INSERT ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_certificate_code();

-- Verification log
CREATE TABLE public.verification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  result text NOT NULL,
  verified_by text NOT NULL DEFAULT 'Pengunjung',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verification_logs_created_at_idx ON public.verification_logs (created_at DESC, id);
GRANT SELECT ON public.verification_logs TO authenticated;
GRANT ALL ON public.verification_logs TO service_role;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read verification logs" ON public.verification_logs
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Public lookup of one certificate by its number (no listing).
CREATE OR REPLACE FUNCTION public.verify_certificate(_code text)
RETURNS TABLE (
  code text, holder_name text, title text, issuer text,
  issued_at date, expires_at date, revoked boolean, revoked_reason text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.code, c.holder_name, c.title, c.issuer, c.issued_at, c.expires_at, c.revoked, c.revoked_reason
  FROM public.certificates c
  WHERE c.code = upper(regexp_replace(_code, '\s+', '', 'g'))
$$;
REVOKE EXECUTE ON FUNCTION public.verify_certificate(text) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated, service_role;

-- Records one check. Status rule mirrors getStatus() in src/lib/certificates.ts:
-- revoked wins over expired; still valid on the expiry date.
CREATE OR REPLACE FUNCTION public.record_verification(_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _normalized text := left(upper(regexp_replace(coalesce(_code, ''), '\s+', '', 'g')), 40);
  _cert public.certificates%ROWTYPE;
  _result text;
BEGIN
  IF _normalized = '' THEN RETURN; END IF;
  SELECT * INTO _cert FROM public.certificates WHERE code = _normalized;
  IF NOT FOUND THEN _result := 'not_found';
  ELSIF _cert.revoked THEN _result := 'revoked';
  ELSIF _cert.expires_at IS NOT NULL AND current_date > _cert.expires_at THEN _result := 'expired';
  ELSE _result := 'valid';
  END IF;
  INSERT INTO public.verification_logs (code, result, verified_by)
  VALUES (
    _normalized,
    _result,
    coalesce((SELECT nullif(p.full_name, '') FROM public.profiles p WHERE p.id = auth.uid()), 'Pengunjung')
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_verification(text) FROM public;
GRANT EXECUTE ON FUNCTION public.record_verification(text) TO anon, authenticated, service_role;

-- New account: create the profile; the first account becomes admin, the rest clients.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('verisert_first_admin'));
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    left(coalesce(
      nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(NEW.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(NEW.email, ''), '@', 1), ''),
      'Pengguna'
    ), 120),
    coalesce(NEW.email, '')
  );
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
      THEN 'client'::public.app_role ELSE 'admin'::public.app_role END
  );
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Example data
INSERT INTO public.certificates (code, holder_name, title, issuer, issued_at, expires_at, revoked, revoked_reason) VALUES
  ('VS-2024-0001', 'Resky Nur Amelia', 'Pelatihan Dasar Pemrograman Web', 'Lembaga Pelatihan Digital Nusantara', '2024-03-12', '2027-03-12', false, NULL),
  ('VS-2024-0002', 'Resky Nur Amelia', 'Sertifikasi Junior Web Developer', 'Lembaga Sertifikasi Profesi Informatika', '2024-08-20', '2026-08-20', false, NULL),
  ('VS-2025-0003', 'Resky Nur Amelia', 'Workshop UI/UX Design', 'Komunitas Desain Makassar', '2025-02-05', NULL, false, NULL),
  ('VS-2025-0004', 'Budi Santoso', 'Pelatihan Keamanan Siber', 'Lembaga Pelatihan Digital Nusantara', '2025-05-17', '2028-05-17', false, NULL),
  ('VS-2025-0005', 'Budi Santoso', 'Sertifikasi Administrator Jaringan', 'Lembaga Sertifikasi Profesi Informatika', '2025-07-09', '2028-07-09', true, 'Data peserta tidak sesuai dengan dokumen pendaftaran'),
  ('VS-2023-0006', 'Siti Rahmawati', 'Kompetensi Analis Data', 'Lembaga Sertifikasi Profesi Informatika', '2023-11-01', '2025-11-01', false, NULL),
  ('VS-2026-0007', 'Siti Rahmawati', 'Bootcamp Data Science', 'Akademi Data Indonesia', '2026-06-30', NULL, false, NULL),
  ('VS-2026-0008', 'Siti Rahmawati', 'Manajemen Proyek Teknologi Informasi', 'Akademi Data Indonesia', '2026-09-14', '2029-09-14', false, NULL),
  ('VS-2026-0009', 'Budi Santoso', 'Pelatihan Cloud Computing', 'Lembaga Pelatihan Digital Nusantara', '2026-10-02', '2028-10-02', false, NULL),
  ('VS-2025-0010', 'Resky Nur Amelia', 'Seminar Nasional Teknologi Informasi', 'Universitas Teknologi Sulawesi', '2025-11-22', NULL, false, NULL);

INSERT INTO public.verification_logs (code, result, verified_by, created_at) VALUES
  ('VS-2026-0008', 'valid', 'Pengunjung', '2026-12-16T09:14:00Z'),
  ('VS-2025-0005', 'revoked', 'Pengunjung', '2026-12-15T13:40:00Z'),
  ('VS-2024-0002', 'expired', 'Pengunjung', '2026-12-14T07:22:00Z'),
  ('VS-2022-0444', 'not_found', 'Pengunjung', '2026-12-12T03:05:00Z'),
  ('VS-2024-0001', 'valid', 'Pengunjung', '2026-12-10T10:51:00Z'),
  ('VS-2026-0007', 'valid', 'Pengunjung', '2026-12-08T02:30:00Z');