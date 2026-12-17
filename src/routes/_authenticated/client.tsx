import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BadgeCheck, CircleAlert, Copy, ExternalLink, LayoutDashboard, Search } from "lucide-react";
import { toast } from "sonner";

import { DashboardShell, sideLink, StatCard } from "@/components/dashboard-shell";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { VerifyForm } from "@/components/verify-form";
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
    <DashboardShell
      roleLabel="Client"
      nav={
        <>
          <Link to="/client" className={sideLink(true)}>
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
          <Link to="/" hash="verifikasi" className={sideLink(false)}>
            <Search className="size-4" />
            Halaman Verifikasi
          </Link>
        </>
      }
    >
      <p className="eyebrow">Dashboard Client</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {firstName ? `Halo, ${firstName}` : "Sertifikat Saya"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        Anda memiliki {mine.length} sertifikat, {active} di antaranya masih berlaku.
      </p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total sertifikat" value={mine.length} icon={<Award className="size-5" />} />
        <StatCard
          label="Masih berlaku"
          value={active}
          icon={<BadgeCheck className="size-5" />}
          tone="bg-success/10 text-success"
        />
        <StatCard
          label="Kedaluwarsa / dicabut"
          value={mine.length - active}
          icon={<CircleAlert className="size-5" />}
          tone="bg-warning/15 text-warning-foreground"
        />
      </dl>

      <section className="doc-frame mt-6 rounded-xl p-6">
        <h2 className="text-lg font-semibold">Periksa sertifikat</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Masukkan nomor sertifikat mana pun untuk melihat keasliannya.
        </p>
        <div className="mt-4 max-w-xl">
          <VerifyForm />
        </div>
      </section>

      <h2 className="mt-10 text-lg font-semibold">Sertifikat saya</h2>
      {mine.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
          Belum ada sertifikat atas nama akun Anda. Sertifikat akan muncul di sini setelah admin
          menerbitkannya untuk akun Anda.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {mine.map((c) => (
            <li
              key={c.id}
              data-testid="client-cert"
              className="doc-frame grid gap-4 rounded-xl p-5 transition-shadow md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-mono text-sm text-muted-foreground">{c.code}</p>
                  <StatusBadge status={getStatus(c, today)} />
                </div>
                <h3 className="mt-2 text-lg font-semibold leading-snug">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {c.issuer} · Terbit {formatDate(c.issued_at)} ·{" "}
                  {c.expires_at ? `Berlaku sampai ${formatDate(c.expires_at)}` : "Tanpa batas waktu"}
                </p>
                {c.revoked && c.revoked_reason ? (
                  <p className="mt-2 text-sm text-destructive">Dicabut: {c.revoked_reason}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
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
    </DashboardShell>
  );
}
