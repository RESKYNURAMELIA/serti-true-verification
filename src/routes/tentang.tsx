import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Eye, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/certificates";

export const Route = createFileRoute("/tentang")({
  head: () => ({
    meta: [
      { title: `Tentang — ${APP_NAME}` },
      {
        name: "description",
        content: `Tujuan ${APP_NAME} dan manfaat verifikasi sertifikat digital bagi penerbit, pemilik, dan penerima sertifikat.`,
      },
      { property: "og:title", content: `Tentang — ${APP_NAME}` },
      {
        property: "og:description",
        content: `Tujuan ${APP_NAME} dan manfaat verifikasi sertifikat digital.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Mencegah pemalsuan",
    text: "Setiap sertifikat memiliki nomor unik yang dicocokkan dengan catatan resmi penerbit.",
  },
  {
    icon: Clock,
    title: "Hasil seketika",
    text: "Status asli, kedaluwarsa, atau dicabut terlihat langsung tanpa menghubungi penerbit.",
  },
  {
    icon: Eye,
    title: "Transparan",
    text: "Pemilik dapat membagikan tautan verifikasi kepada perusahaan atau lembaga mana pun.",
  },
];

function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="eyebrow">Tentang {APP_NAME}</p>
      <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Verifikasi sertifikat yang cepat dan dapat dipercaya
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        {APP_NAME} adalah sistem verifikasi keaslian sertifikat digital. Tujuannya sederhana:
        memudahkan siapa pun memastikan bahwa sebuah sertifikat benar-benar diterbitkan secara
        resmi dan masih berlaku.
      </p>

      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {BENEFITS.map((b) => (
          <li key={b.title} className="doc-frame rounded-xl p-6">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <b.icon className="size-5" />
            </span>
            <h2 className="mt-5 text-lg font-semibold">{b.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <Button asChild size="lg">
          <Link to="/" hash="verifikasi">
            Verifikasi sertifikat
          </Link>
        </Button>
      </div>
    </main>
  );
}
