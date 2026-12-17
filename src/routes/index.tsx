import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileSearch, Search, ShieldCheck } from "lucide-react";

import { CertificateIllustration } from "@/components/certificate-illustration";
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

function Index() {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16 lg:py-20">
        <div className="min-w-0">
          <p className="eyebrow">Digital Certificate Verification</p>
          <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Pastikan <span className="text-seal">Keaslian Sertifikat</span> Anda
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Masukkan nomor sertifikat untuk memeriksa keaslian, pemilik, penerbit, dan masa
            berlakunya langsung dari catatan resmi.
          </p>
          <div id="verifikasi" className="doc-frame mt-8 max-w-xl scroll-mt-28 rounded-xl p-5 sm:p-6">
            <VerifyForm showExamples />
          </div>
        </div>
        <CertificateIllustration className="pb-6" />
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="eyebrow">Cara Kerja</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Tiga langkah sederhana
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl border border-border bg-background p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-document"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-display text-4xl font-semibold text-gold/50">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start">
        <div>
          <p className="eyebrow">Tentang {APP_NAME}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Kepercayaan dimulai dari sertifikat yang bisa dibuktikan
          </h2>
        </div>
        <div className="space-y-4 leading-relaxed text-muted-foreground">
          <p>
            {APP_NAME} membantu lembaga penerbit, pemilik sertifikat, dan pihak yang menerima
            sertifikat memastikan bahwa sebuah sertifikat benar-benar diterbitkan secara resmi.
          </p>
          <p>
            Dengan satu nomor sertifikat, siapa pun dapat melihat status terkini tanpa harus
            menghubungi penerbit, sehingga pemalsuan lebih mudah dicegah.
          </p>
          <Link
            to="/tentang"
            className="inline-flex items-center gap-1.5 rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Selengkapnya tentang {APP_NAME}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
