import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, FileSearch, Search, ShieldCheck, UserRound, Zap } from "lucide-react";

import { CertificateIllustration } from "@/components/certificate-illustration";
import { Button } from "@/components/ui/button";
import { VerifyForm } from "@/components/verify-form";
import { APP_NAME } from "@/lib/certificates";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${APP_NAME} — Sistem Verifikasi Keaslian Sertifikat` },
      {
        name: "description",
        content:
          "Pastikan keaslian sertifikat Anda. Masukkan nomor sertifikat untuk melihat status, pemilik, dan penerbitnya.",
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

const POINTS = [
  { icon: Zap, text: "Hasil dalam hitungan detik" },
  { icon: ShieldCheck, text: "Langsung dari catatan resmi" },
  { icon: UserRound, text: "Tanpa perlu membuat akun" },
];

const AUDIENCE = [
  {
    icon: Building2,
    title: "Lembaga penerbit",
    text: "Menerbitkan, mencabut, dan memantau sertifikat dari satu dashboard.",
  },
  {
    icon: UserRound,
    title: "Pemilik sertifikat",
    text: "Melihat sertifikat miliknya dan membagikan tautan verifikasi.",
  },
  {
    icon: ShieldCheck,
    title: "Perusahaan & instansi",
    text: "Memastikan sertifikat pelamar atau mitra benar-benar asli.",
  },
];

function Index() {
  return (
    <main>
      <section className="hero-glow border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-14 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16 lg:py-24">
          <div className="min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-700">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-card px-3.5 py-1.5">
              <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
              <span className="eyebrow">Digital Certificate Verification</span>
            </p>
            <h1 className="mt-6 text-balance font-display text-[2.6rem] font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.25rem]">
              Pastikan <em className="text-seal">Keaslian Sertifikat</em> Anda
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Masukkan nomor sertifikat untuk memeriksa keaslian, pemilik, penerbit, dan masa
              berlakunya langsung dari catatan resmi.
            </p>
            <div
              id="verifikasi"
              className="doc-frame mt-8 max-w-xl scroll-mt-28 rounded-2xl border-t-2 border-t-gold p-5 sm:p-6"
            >
              <VerifyForm showExamples />
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {POINTS.map((p) => (
                <li key={p.text} className="flex items-center gap-2">
                  <p.icon className="size-4 text-seal" />
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
          <CertificateIllustration className="pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-1000" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Cara Kerja</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Tiga langkah sederhana
          </h2>
          <p className="mt-3 text-muted-foreground">
            Tidak perlu menghubungi penerbit. Cukup nomor sertifikat.
          </p>
        </div>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="doc-frame group rounded-2xl p-7 transition-all duration-200 hover:-translate-y-1 hover:border-gold/60"
            >
              <div className="flex items-start justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors group-hover:bg-gold group-hover:text-primary">
                  <step.icon className="size-5" />
                </span>
                <span className="font-display text-5xl font-semibold leading-none text-gold/45">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <p className="eyebrow">Tentang {APP_NAME}</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Kepercayaan dimulai dari sertifikat yang bisa dibuktikan
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              {APP_NAME} membantu memastikan bahwa sebuah sertifikat benar-benar diterbitkan
              secara resmi. Dengan satu nomor, status terkini langsung terlihat sehingga
              pemalsuan lebih mudah dicegah.
            </p>
            <Link
              to="/tentang"
              className="mt-6 inline-flex items-center gap-1.5 rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Selengkapnya tentang {APP_NAME}
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="space-y-3">
            {AUDIENCE.map((a) => (
              <li
                key={a.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 rounded-xl border border-border bg-background p-5"
              >
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-seal">
                  <a.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{a.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 rounded-2xl bg-primary px-7 py-10 text-primary-foreground sm:px-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight">
              Punya sertifikat yang ingin diperiksa?
            </h2>
            <p className="mt-2 text-primary-foreground/70">
              Siapkan nomornya dan lihat hasilnya sekarang juga.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-12 bg-gold px-6 text-primary hover:bg-gold/90 focus-visible:ring-gold"
          >
            <Link to="/" hash="verifikasi">
              Verifikasi sekarang
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
