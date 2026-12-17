import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { RouteError, RouteNotFound } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { APP_NAME, formatDate, getStatus, todayISO } from "@/lib/certificates";
import { myCertificatesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/client")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(myCertificatesQuery(context.userId)),
  head: () => ({
    meta: [
      { title: `Sertifikat Saya — ${APP_NAME}` },
      { name: "description", content: "Daftar sertifikat milik Anda beserta status keasliannya." },
      { property: "og:title", content: `Sertifikat Saya — ${APP_NAME}` },
      {
        property: "og:description",
        content: "Daftar sertifikat milik Anda beserta status keasliannya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ClientPage,
});

function ClientPage() {
  const { userId } = Route.useRouteContext();
  const { fullName } = useAuth();
  const { data: mine } = useSuspenseQuery(myCertificatesQuery(userId));

  const today = todayISO();
  const active = mine.filter((c) => getStatus(c, today) === "valid").length;
  const firstName = fullName?.split(" ")[0];

  async function copyLink(code: string) {
    const url = `${window.location.origin}/verifikasi/${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Tautan verifikasi disalin");
    } catch {
      toast.error("Tidak bisa menyalin tautan");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Dasbor client
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
        {firstName ? `Halo, ${firstName}` : "Sertifikat Saya"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        Anda memiliki {mine.length} sertifikat, {active} di antaranya masih berlaku.
      </p>

      {mine.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
          Belum ada sertifikat atas nama akun Anda. Sertifikat akan muncul di sini setelah admin
          menerbitkannya untuk akun Anda.
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {mine.map((c) => (
            <li
              key={c.id}
              data-testid="client-cert"
              className="doc-frame flex flex-col rounded-sm bg-card p-7 shadow-document"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-sm text-muted-foreground">{c.code}</p>
                <StatusBadge status={getStatus(c, today)} />
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold leading-tight">{c.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{c.issuer}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-muted-foreground">Terbit</dt>
                  <dd className="font-medium">{formatDate(c.issued_at)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Berlaku sampai</dt>
                  <dd className="font-medium">
                    {c.expires_at ? formatDate(c.expires_at) : "Tanpa batas waktu"}
                  </dd>
                </div>
              </dl>
              {c.revoked && c.revoked_reason ? (
                <p className="mt-4 text-sm text-destructive">Dicabut: {c.revoked_reason}</p>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link to="/verifikasi/$kode" params={{ kode: c.code }}>
                    <ExternalLink className="size-4" />
                    Halaman verifikasi
                  </Link>
                </Button>
                <Button variant="outline" size="sm" onClick={() => void copyLink(c.code)}>
                  <Copy className="size-4" />
                  Salin tautan
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
