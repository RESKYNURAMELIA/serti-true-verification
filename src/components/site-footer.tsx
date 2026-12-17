import { Link } from "@tanstack/react-router";

import { Wordmark } from "@/components/logo";
import { useIsDashboard } from "@/components/site-header";

const link =
  "rounded-sm text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function SiteFooter() {
  if (useIsDashboard()) return null;
  return (
    <footer className="bg-primary text-primary-foreground [--logo-ring:var(--primary)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <Wordmark />
          <p className="mt-3 max-w-sm text-sm text-primary-foreground/70">
            Sistem verifikasi keaslian sertifikat digital. Cepat, jelas, dan dapat dipercaya.
          </p>
        </div>
        <nav className="flex flex-wrap items-start gap-x-8 gap-y-3" aria-label="Navigasi kaki">
          <Link to="/" className={link}>
            Beranda
          </Link>
          <Link to="/" hash="verifikasi" className={link}>
            Verifikasi
          </Link>
          <Link to="/tentang" className={link}>
            Tentang
          </Link>
          <Link to="/auth" className={link}>
            Masuk
          </Link>
        </nav>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-primary-foreground/60 sm:px-6">
          © 2026 VeriSert. Sistem Verifikasi Keaslian Sertifikat.
        </p>
      </div>
    </footer>
  );
}
