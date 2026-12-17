import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Ban, CircleHelp, Clock, ShieldCheck, type LucideIcon } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/route-states";
import { SealMark } from "@/components/logo";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  APP_NAME,
  formatDate,
  getStatus,
  normalizeCode,
  todayISO,
  type VerifyStatus,
} from "@/lib/certificates";
import { verifyQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/verifikasi/$kode")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(verifyQuery(normalizeCode(params.kode))),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  head: ({ params }) => ({
    meta: [
      { title: `Hasil verifikasi ${params.kode} — ${APP_NAME}` },
      { name: "description", content: `Hasil pemeriksaan keaslian sertifikat nomor ${params.kode}.` },
      { property: "og:title", content: `Hasil verifikasi ${params.kode} — ${APP_NAME}` },
      {
        property: "og:description",
        content: `Hasil pemeriksaan keaslian sertifikat nomor ${params.kode}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: VerifyPage,
});

const VERDICT: Record<
  VerifyStatus,
  { icon: LucideIcon; title: string; text: string; tone: string }
> = {
  valid: {
    icon: ShieldCheck,
    title: "Sertifikat asli dan masih berlaku",
    text: "Nomor ini terdaftar resmi dan datanya sesuai dengan catatan penerbit.",
    tone: "border-success/30 bg-success/10 text-success",
  },
  expired: {
    icon: Clock,
    title: "Sertifikat asli, tetapi sudah kedaluwarsa",
    text: "Sertifikat ini pernah diterbitkan secara resmi, namun masa berlakunya telah habis.",
    tone: "border-warning/40 bg-warning/15 text-warning-foreground",
  },
  revoked: {
    icon: Ban,
    title: "Sertifikat telah dicabut",
    text: "Penerbit telah mencabut sertifikat ini sehingga tidak lagi berlaku.",
    tone: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  not_found: {
    icon: CircleHelp,
    title: "Sertifikat tidak ditemukan",
    text: "Nomor ini tidak terdaftar di sistem. Periksa kembali penulisannya atau hubungi penerbit.",
    tone: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3.5 last:border-b-0 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-semibold">{children}</dd>
    </div>
  );
}

function VerifyPage() {
  const { kode } = Route.useParams();
  const code = normalizeCode(kode);
  const { data: certificate } = useSuspenseQuery(verifyQuery(code));
  const status: VerifyStatus = certificate ? getStatus(certificate, todayISO()) : "not_found";
  const verdict = VERDICT[status];
  const Icon = verdict.icon;

  return (
    <main className="hero-glow min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        to="/"
        hash="verifikasi"
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft className="size-4" />
        Verifikasi nomor lain
      </Link>

      <article className="doc-frame mt-6 overflow-hidden rounded-2xl border-t-2 border-t-gold motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
        <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-5 sm:px-10">
          <div className="flex min-w-0 items-center gap-3 text-primary">
            <SealMark className="size-9 shrink-0" />
            <div className="min-w-0">
              <p className="eyebrow">Hasil Verifikasi</p>
              <p className="truncate text-sm text-muted-foreground">Dokumen verifikasi resmi VeriSert</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </header>

        <div className="px-6 py-8 sm:px-10">
          <div
            className={cn("flex items-center gap-4 rounded-xl border p-5 sm:p-6", verdict.tone)}
            role="status"
            data-testid="verdict"
            data-status={status}
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-card shadow-document">
              <Icon className="size-7" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold leading-tight">{verdict.title}</h1>
              <p className="mt-1.5 text-sm text-foreground/80">{verdict.text}</p>
            </div>
          </div>

          <dl className="mt-6">
            <Row label="Nomor sertifikat">
              <span className="break-all font-mono font-medium">{code}</span>
            </Row>
            {certificate ? (
              <>
                <Row label="Nama pemilik">{certificate.holder_name}</Row>
                <Row label="Nama pelatihan">{certificate.title}</Row>
                <Row label="Lembaga penerbit">{certificate.issuer}</Row>
                <Row label="Tanggal terbit">{formatDate(certificate.issued_at)}</Row>
                <Row label="Tanggal kedaluwarsa">
                  {certificate.expires_at
                    ? formatDate(certificate.expires_at)
                    : "Tanpa batas waktu"}
                </Row>
                {certificate.revoked && certificate.revoked_reason ? (
                  <Row label="Alasan pencabutan">{certificate.revoked_reason}</Row>
                ) : null}
              </>
            ) : null}
          </dl>

          <div className="mt-8">
            <Button asChild variant="outline">
              <Link to="/" hash="verifikasi">
                Periksa sertifikat lain
              </Link>
            </Button>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/60 px-6 py-4 text-xs text-muted-foreground sm:px-10">
          <span>Diperiksa pada {formatDate(todayISO())}</span>
          <span className="font-mono">verisert · {code}</span>
        </footer>
      </article>
      </div>
    </main>
  );
}
