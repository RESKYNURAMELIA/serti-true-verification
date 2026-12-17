import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileSearch, Search, ShieldCheck, Stamp } from "lucide-react";
import { useState, type FormEvent } from "react";

import { SealMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { APP_NAME, normalizeCode } from "@/lib/certificates";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${APP_NAME} — Sistem Verifikasi Keaslian Sertifikat` },
      {
        name: "description",
        content:
          "Periksa keaslian sertifikat secara daring. Masukkan nomor sertifikat untuk melihat status, pemilik, dan penerbitnya.",
      },
      { property: "og:title", content: `${APP_NAME} — Sistem Verifikasi Keaslian Sertifikat` },
      {
        property: "og:description",
        content: "Masukkan nomor sertifikat untuk memeriksa keaslian dan masa berlakunya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const EXAMPLES = [
  { code: "VS-2024-0001", note: "asli" },
  { code: "VS-2024-0002", note: "kedaluwarsa" },
  { code: "VS-2025-0005", note: "dicabut" },
  { code: "VS-2020-9999", note: "tidak terdaftar" },
];

const STEPS = [
  {
    icon: FileSearch,
    title: "Temukan nomor sertifikat",
    text: "Nomor tertera di bagian bawah sertifikat, dengan format VS-TAHUN-NOMOR.",
  },
  {
    icon: Search,
    title: "Masukkan dan periksa",
    text: "Sistem mencocokkan nomor dengan catatan resmi milik penerbit.",
  },
  {
    icon: ShieldCheck,
    title: "Lihat hasilnya",
    text: "Anda langsung tahu apakah sertifikat asli, kedaluwarsa, atau sudah dicabut.",
  },
];

function Index() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const kode = normalizeCode(code);
    if (!kode) {
      setError("Masukkan nomor sertifikat terlebih dahulu.");
      return;
    }
    // Logged for the admin's history; the result page does not depend on it.
    void supabase
      .rpc("record_verification", { _code: kode })
      .then(() => queryClient.invalidateQueries({ queryKey: ["logs"] }));
    void navigate({ to: "/verifikasi/$kode", params: { kode } });
  }

  return (
    <main>
      <section className="paper-grid border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:py-24">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <Stamp className="size-3.5 text-seal" />
              Sistem Verifikasi Keaslian Sertifikat
            </p>
            <h1 className="mt-6 text-balance font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
              Asli atau palsu? Periksa sertifikat dalam <em className="text-seal">hitungan detik</em>.
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg text-muted-foreground">
              Masukkan nomor sertifikat untuk memastikan keaslian, pemilik, penerbit, dan masa
              berlakunya langsung dari catatan resmi.
            </p>

            <form onSubmit={onSubmit} className="mt-8 max-w-xl" noValidate>
              <label htmlFor="kode" className="text-sm font-medium">
                Nomor sertifikat
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <Input
                  id="kode"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  placeholder="VS-2024-0001"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "kode-error" : undefined}
                  className="h-12 bg-card font-mono text-base uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
                />
                <Button type="submit" size="lg" className="h-12 shrink-0 px-6">
                  <Search className="size-4" />
                  Verifikasi
                </Button>
              </div>
              {error ? (
                <p id="kode-error" role="alert" className="mt-2 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>Coba contoh:</span>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.code}
                    type="button"
                    onClick={() => {
                      setCode(ex.code);
                      setError(null);
                    }}
                    className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs text-foreground transition-colors hover:border-primary"
                    title={`Contoh sertifikat ${ex.note}`}
                  >
                    {ex.code}
                  </button>
                ))}
              </div>
            </form>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:rotate-2" aria-hidden="true">
            <div className="doc-frame rounded-sm bg-card p-8 shadow-document">
              <p className="text-center text-[0.65rem] font-medium uppercase tracking-[0.3em] text-muted-foreground">
                Sertifikat Kompetensi
              </p>
              <p className="mt-6 text-center text-xs text-muted-foreground">Diberikan kepada</p>
              <p className="mt-1 text-center font-display text-2xl font-semibold">
                Resky Nur Amelia
              </p>
              <div className="mx-auto mt-4 h-px w-24 bg-seal" />
              <p className="mt-4 text-center text-sm text-muted-foreground">
                atas kelulusan program
                <br />
                <span className="font-medium text-foreground">
                  Pelatihan Dasar Pemrograman Web
                </span>
              </p>
              <div className="mt-8 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                    No. sertifikat
                  </p>
                  <p className="font-mono text-sm">VS-2024-0001</p>
                </div>
                <SealMark className="size-16 text-seal" />
              </div>
            </div>
            <div className="absolute -bottom-4 -left-3 flex items-center gap-2 rounded-full border border-success/30 bg-card px-4 py-2 text-sm font-medium text-success shadow-document">
              <ShieldCheck className="size-4" />
              Terverifikasi asli
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight">Cara kerjanya</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <step.icon className="size-6 text-primary" />
                <span className="font-display text-3xl text-border">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
