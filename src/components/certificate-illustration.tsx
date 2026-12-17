import { BadgeCheck, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

/** Decorative digital certificate card with a "verified" label. */
export function CertificateIllustration({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-md", className)} aria-hidden="true">
      <div className="rounded-2xl border border-border bg-card p-7 text-card-foreground shadow-document sm:p-8">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Sertifikat Digital</span>
          <BadgeCheck className="size-6 text-gold" />
        </div>
        <p className="mt-7 text-xs text-muted-foreground">Diberikan kepada</p>
        <p className="mt-1 font-display text-2xl font-semibold">Resky Nur Amelia</p>
        <div className="mt-4 h-px w-16 bg-gold" />
        <p className="mt-4 text-sm text-muted-foreground">atas kelulusan program</p>
        <p className="text-sm font-semibold">Pelatihan Dasar Pemrograman Web</p>
        <div className="mt-7 grid grid-cols-2 gap-4 border-t border-border pt-5 text-xs">
          <div>
            <p className="text-muted-foreground">No. sertifikat</p>
            <p className="mt-0.5 font-mono text-sm">VS-2024-0001</p>
          </div>
          <div>
            <p className="text-muted-foreground">Berlaku sampai</p>
            <p className="mt-0.5 text-sm font-medium">12 Maret 2027</p>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-4 right-6 flex items-center gap-2 rounded-full border border-success/25 bg-card px-4 py-2 text-sm font-semibold text-success shadow-document">
        <ShieldCheck className="size-4" />
        Terverifikasi
      </div>
    </div>
  );
}
