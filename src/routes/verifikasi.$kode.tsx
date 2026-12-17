import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Ban, CircleHelp, Clock, ShieldCheck, type LucideIcon } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/route-states";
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
    tone: "border-border bg-muted text-foreground",
  },
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium">{children}</dd>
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
    <main className="paper-grid min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Verifikasi nomor lain
        </Link>

        <article className="doc-frame mt-6 rounded-sm bg-card p-6 shadow-document sm:p-10">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Hasil verifikasi
          </p>
          <p className="mt-2 break-all font-mono text-lg">{code}</p>

          <div
            className={cn("mt-6 flex items-start gap-4 rounded-lg border p-5", verdict.tone)}
            role="status"
            data-testid="verdict"
            data-status={status}
          >
            <Icon className="mt-0.5 size-8 shrink-0" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold leading-tight">{verdict.title}</h1>
              <p className="mt-1 text-sm text-foreground/80">{verdict.text}</p>
            </div>
          </div>

          {certificate ? (
            <dl className="mt-6">
              <Row label="Nama pemilik">{certificate.holder_name}</Row>
              <Row label="Program / sertifikat">{certificate.title}</Row>
              <Row label="Penerbit">{certificate.issuer}</Row>
              <Row label="Tanggal terbit">{formatDate(certificate.issued_at)}</Row>
              <Row label="Berlaku sampai">
                {certificate.expires_at
                  ? formatDate(certificate.expires_at)
                  : "Tanpa batas waktu"}
              </Row>
              {certificate.revoked && certificate.revoked_reason ? (
                <Row label="Alasan pencabutan">{certificate.revoked_reason}</Row>
              ) : null}
            </dl>
          ) : null}

          <div className="mt-8">
            <Button asChild variant="outline">
              <Link to="/">Periksa sertifikat lain</Link>
            </Button>
          </div>
        </article>
      </div>
    </main>
  );
}
