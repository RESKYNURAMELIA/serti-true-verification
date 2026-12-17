import { Award, Check, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

/** Decorative digital certificate: a sheet with a navy header, gold seal and a "verified" label. */
export function CertificateIllustration({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-md", className)} aria-hidden="true">
      {/* sheet behind, for depth */}
      <div className="absolute inset-x-6 -top-3 bottom-6 -rotate-3 rounded-2xl border border-border bg-card/70 shadow-document" />

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-document">
        <div className="flex items-center justify-between bg-primary px-7 py-4 text-primary-foreground">
          <span className="text-xs font-semibold uppercase tracking-[0.18em]">
            Sertifikat Digital
          </span>
          <span className="flex size-9 items-center justify-center rounded-full bg-gold text-primary">
            <Award className="size-5" />
          </span>
        </div>

        <div className="px-7 pb-7 pt-6">
          <p className="text-xs text-muted-foreground">Diberikan kepada</p>
          <p className="mt-1 font-display text-2xl font-semibold">Resky Nur Amelia</p>
          <div className="mt-4 h-px w-16 bg-gold" />
          <p className="mt-4 text-sm text-muted-foreground">atas kelulusan program</p>
          <p className="text-sm font-semibold">Pelatihan Dasar Pemrograman Web</p>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-muted p-4 text-xs">
            <div>
              <p className="text-muted-foreground">No. sertifikat</p>
              <p className="mt-0.5 font-mono text-sm">VS-2024-0001</p>
            </div>
            <div>
              <p className="text-muted-foreground">Berlaku sampai</p>
              <p className="mt-0.5 text-sm font-medium">12 Maret 2027</p>
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-sm">
            {["Nomor terdaftar resmi", "Data sesuai catatan penerbit"].map((line) => (
              <li key={line} className="flex items-center gap-2 text-muted-foreground">
                <span className="flex size-4 items-center justify-center rounded-full bg-success/15 text-success">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="absolute -bottom-4 right-6 flex items-center gap-2 rounded-full border border-success/25 bg-card px-4 py-2 text-sm font-semibold text-success shadow-document">
        <ShieldCheck className="size-4" />
        Terverifikasi
      </div>
    </div>
  );
}
