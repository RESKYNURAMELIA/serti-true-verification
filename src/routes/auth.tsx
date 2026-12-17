import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dashboardPath, useAuth } from "@/hooks/use-auth";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { APP_NAME } from "@/lib/certificates";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: `Masuk atau Daftar — ${APP_NAME}` },
      { name: "description", content: "Masuk atau buat akun untuk melihat dan mengelola sertifikat." },
      { property: "og:title", content: `Masuk atau Daftar — ${APP_NAME}` },
      {
        property: "og:description",
        content: "Masuk atau buat akun untuk melihat dan mengelola sertifikat.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const result = await lovable.auth.signInWithOAuth("google", {
          redirect_uri: window.location.origin,
        });
        if (result.error) {
          onError("Masuk dengan Google gagal. Silakan coba lagi.");
          setBusy(false);
        }
      }}
      // Google's brand rules fix these colors (light theme).
      style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}
      className="flex h-10 w-full items-center justify-center rounded-md border pl-3 pr-3 text-sm font-medium leading-5 disabled:opacity-60"
    >
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" className="mr-2.5 shrink-0">
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
      </svg>
      Lanjutkan dengan Google
    </button>
  );
}

function AuthPage() {
  const { ready, user, role } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmSentTo, setConfirmSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (ready && user && role) void navigate({ to: dashboardPath(role), replace: true });
  }, [ready, user, role, navigate]);

  async function onSignIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setError(
        err.message.toLowerCase().includes("confirm")
          ? "Email belum dikonfirmasi. Buka tautan di email Anda terlebih dahulu."
          : "Email atau kata sandi salah.",
      );
    }
    setBusy(false);
  }

  async function onSignUp(event: FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) return setError("Isi nama lengkap Anda.");
    if (password.length < 8) return setError("Kata sandi minimal 8 karakter.");
    setBusy(true);
    setError(null);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: fullName.trim().slice(0, 120) },
      },
    });
    if (err) {
      setError(
        err.message.toLowerCase().includes("registered")
          ? "Email ini sudah terdaftar. Silakan masuk."
          : "Pendaftaran gagal. Periksa email dan kata sandi Anda, lalu coba lagi.",
      );
    } else if (!data.session) {
      setConfirmSentTo(email.trim());
    }
    setBusy(false);
  }

  const emailField = (id: string) => (
    <div className="space-y-2">
      <Label htmlFor={id}>Email</Label>
      <Input
        id={id}
        type="email"
        autoComplete="email"
        required
        maxLength={255}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </div>
  );

  return (
    <main className="paper-grid min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <section className="doc-frame rounded-sm bg-card p-8 shadow-document">
          {confirmSentTo ? (
            <div role="status">
              <MailCheck className="size-10 text-success" />
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">
                Periksa email Anda
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Kami mengirim tautan konfirmasi ke <strong>{confirmSentTo}</strong>. Buka tautan
                itu untuk mengaktifkan akun, lalu masuk di sini.
              </p>
              <Button variant="outline" className="mt-6" onClick={() => setConfirmSentTo(null)}>
                Kembali ke halaman masuk
              </Button>
            </div>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tight">
                Masuk ke {APP_NAME}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Admin mengelola sertifikat, client melihat sertifikat miliknya.
              </p>

              <Tabs defaultValue="masuk" className="mt-6" onValueChange={() => setError(null)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="masuk">Masuk</TabsTrigger>
                  <TabsTrigger value="daftar">Daftar</TabsTrigger>
                </TabsList>

                <TabsContent value="masuk">
                  <form onSubmit={onSignIn} className="mt-4 space-y-4">
                    {emailField("email-masuk")}
                    <div className="space-y-2">
                      <Label htmlFor="sandi-masuk">Kata sandi</Label>
                      <Input
                        id="sandi-masuk"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={busy}>
                      Masuk
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="daftar">
                  <form onSubmit={onSignUp} className="mt-4 space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="nama">Nama lengkap</Label>
                      <Input
                        id="nama"
                        autoComplete="name"
                        required
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    {emailField("email-daftar")}
                    <div className="space-y-2">
                      <Label htmlFor="sandi-daftar">Kata sandi (minimal 8 karakter)</Label>
                      <Input
                        id="sandi-daftar"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={busy}>
                      Buat akun
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              {error ? (
                <p role="alert" className="mt-4 text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                atau
                <span className="h-px flex-1 bg-border" />
              </div>
              <GoogleButton onError={setError} />
            </>
          )}
        </section>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Akun pertama yang terdaftar otomatis menjadi admin; akun berikutnya menjadi client.
        </p>
      </div>
    </main>
  );
}
