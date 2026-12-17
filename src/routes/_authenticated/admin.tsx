import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  Award,
  BadgeCheck,
  Ban,
  Clock,
  FileText,
  History,
  LayoutDashboard,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { DashboardShell, sideLink, StatCard, WelcomeBanner } from "@/components/dashboard-shell";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  APP_NAME,
  formatDate,
  formatDateTime,
  getStatus,
  todayISO,
  toVerifyStatus,
  type Certificate,
} from "@/lib/certificates";
import { certificatesQuery, logsQuery, profilesQuery } from "@/lib/queries";

const STATUS_FILTERS = ["semua", "valid", "expired", "revoked"];
const NO_ACCOUNT = "none";
const VIEWS = ["sertifikat", "client", "riwayat"] as const;
type View = (typeof VIEWS)[number];
const RECENT_COUNT = 5;

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; status?: string; view?: View } => {
    const q = search["q"];
    const status = search["status"];
    const view = VIEWS.find((v) => v === search["view"]);
    return {
      ...(view ? { view } : {}),
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof status === "string" && status ? { status } : {}),
    };
  },
  // Page gate only; the database refuses every admin read and write from non-admins.
  beforeLoad: async ({ context }) => {
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw redirect({ to: "/client" });
  },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(certificatesQuery),
      context.queryClient.ensureQueryData(logsQuery),
      context.queryClient.ensureQueryData(profilesQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: `Dasbor Admin — ${APP_NAME}` },
      { name: "description", content: "Kelola sertifikat: terbitkan, cabut, dan pantau verifikasi." },
      { property: "og:title", content: `Dasbor Admin — ${APP_NAME}` },
      {
        property: "og:description",
        content: "Kelola sertifikat: terbitkan, cabut, dan pantau verifikasi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: AdminPage,
});

function useCertificateActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["certificates"] });
  const fail = () => toast.error("Perubahan gagal disimpan. Silakan coba lagi.");

  const setRevoked = useMutation({
    mutationFn: async (input: { id: string; revoked: boolean; reason: string | null }) => {
      const { error } = await supabase
        .from("certificates")
        .update({ revoked: input.revoked, revoked_reason: input.reason })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: fail,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("certificates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: fail,
  });

  return { setRevoked, remove };
}

function AdminPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: certificates } = useSuspenseQuery(certificatesQuery);
  const { data: logs } = useSuspenseQuery(logsQuery);
  const { data: profiles } = useSuspenseQuery(profilesQuery);
  const { userId } = Route.useRouteContext();
  const { fullName } = useAuth();
  const view = search.view;
  const { setRevoked, remove } = useCertificateActions();

  const [addOpen, setAddOpen] = useState(false);
  const [toRevoke, setToRevoke] = useState<Certificate | null>(null);
  const [reason, setReason] = useState("");
  const [toDelete, setToDelete] = useState<Certificate | null>(null);

  const today = todayISO();
  const q = search.q ?? "";
  const status = search.status && STATUS_FILTERS.includes(search.status) ? search.status : "semua";

  function setFilters(nextQ: string, nextStatus: string) {
    void navigate({
      to: ".",
      replace: true,
      search: () => ({
        ...(view ? { view } : {}),
        ...(nextQ ? { q: nextQ } : {}),
        ...(nextStatus !== "semua" ? { status: nextStatus } : {}),
      }),
    });
  }

  const withStatus = certificates.map((c) => ({ cert: c, status: getStatus(c, today) }));
  const needle = q.trim().toLowerCase();
  const rows = withStatus.filter(
    (r) =>
      (status === "semua" || r.status === status) &&
      (!needle ||
        r.cert.code.toLowerCase().includes(needle) ||
        r.cert.holder_name.toLowerCase().includes(needle) ||
        r.cert.title.toLowerCase().includes(needle)),
  );
  const count = (s: string) => withStatus.filter((r) => r.status === s).length;

  const clients = profiles.filter((p) => p.id !== userId);
  const shown = view === "sertifikat" || needle ? rows : rows.slice(0, RECENT_COUNT);

  const searchInput = (
    <div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        aria-label="Cari sertifikat"
        placeholder="Cari nomor, nama, atau program"
        value={q}
        onChange={(e) => setFilters(e.target.value, status)}
        className="h-10 bg-card pl-9"
      />
    </div>
  );

  const addButton = (
    <Button onClick={() => setAddOpen(true)} className="h-10 shrink-0">
      <Plus className="size-4" />
      Tambah Sertifikat
    </Button>
  );

  const certificateTable = (
    <div className="doc-frame mt-4 overflow-x-auto rounded-xl">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/60 hover:bg-muted/60">
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5">Nomor</TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pemilik</TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Program</TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Terbit</TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                Tidak ada sertifikat yang cocok.
              </TableCell>
            </TableRow>
          ) : (
            shown.map(({ cert, status: s }) => (
              <TableRow key={cert.id} data-testid="cert-row">
                <TableCell className="px-5 py-4">
                  <Link
                    to="/verifikasi/$kode"
                    params={{ kode: cert.code }}
                    className="whitespace-nowrap rounded-sm font-mono text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {cert.code}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 font-medium">
                  {cert.holder_name}
                  {cert.holder_id ? null : (
                    <span className="block text-xs font-normal text-muted-foreground">
                      Tanpa akun
                    </span>
                  )}
                </TableCell>
                <TableCell className="min-w-56 py-4">
                  {cert.title}
                  <span className="block text-xs text-muted-foreground">{cert.issuer}</span>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4">{formatDate(cert.issued_at)}</TableCell>
                <TableCell className="py-4">
                  <StatusBadge status={s} />
                </TableCell>
                <TableCell className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    {cert.revoked ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setRevoked.mutate(
                            { id: cert.id, revoked: false, reason: null },
                            { onSuccess: () => toast.success(`${cert.code} dipulihkan`) },
                          )
                        }
                      >
                        <RotateCcw className="size-4" />
                        Pulihkan
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setReason("");
                          setToRevoke(cert);
                        }}
                      >
                        <Ban className="size-4" />
                        Cabut
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      aria-label={`Hapus ${cert.code}`}
                      onClick={() => setToDelete(cert)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );

  const titles: Record<View, string> = {
    sertifikat: "Data Sertifikat",
    client: "Data Client",
    riwayat: "Riwayat Verifikasi",
  };

  return (
    <DashboardShell
      roleLabel="Administrator"
      nav={
        <>
          <Link to="/admin" className={sideLink(!view)}>
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
          <Link to="/admin" search={{ view: "sertifikat" }} className={sideLink(view === "sertifikat")}>
            <FileText className="size-4" />
            Data Sertifikat
          </Link>
          <Link to="/admin" search={{ view: "client" }} className={sideLink(view === "client")}>
            <Users className="size-4" />
            Data Client
          </Link>
          <Link to="/admin" search={{ view: "riwayat" }} className={sideLink(view === "riwayat")}>
            <History className="size-4" />
            Riwayat Verifikasi
          </Link>
        </>
      }
    >
      {view ? (
        <>
          <p className="eyebrow">Administrator</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {titles[view]}
          </h1>
        </>
      ) : (
        <>
          <WelcomeBanner
            eyebrow="Dashboard"
            title={`Selamat datang${fullName ? `, ${fullName}` : ""}`}
            text="Berikut ringkasan sertifikat yang Anda kelola."
            action={
              <Button
                onClick={() => setAddOpen(true)}
                className="h-11 bg-gold px-5 text-primary hover:bg-gold/90"
              >
                <Plus className="size-4" />
                Tambah Sertifikat
              </Button>
            }
          />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total sertifikat" value={withStatus.length} icon={<Award className="size-5" />} />
            <StatCard
              label="Berlaku"
              value={count("valid")}
              icon={<BadgeCheck className="size-5" />}
              tone="bg-success/10 text-success"
            />
            <StatCard
              label="Kedaluwarsa"
              value={count("expired")}
              icon={<Clock className="size-5" />}
              tone="bg-warning/15 text-warning-foreground"
            />
            <StatCard
              label="Dicabut"
              value={count("revoked")}
              icon={<Ban className="size-5" />}
              tone="bg-destructive/10 text-destructive"
            />
          </dl>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-lg font-semibold">Sertifikat terbaru</h2>
            <Link
              to="/admin"
              search={{ view: "sertifikat" }}
              className="rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Lihat semua ({withStatus.length})
            </Link>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">{searchInput}</div>
          {certificateTable}
        </>
      )}

      {view === "sertifikat" ? (
        <>
          <p className="mt-2 text-muted-foreground">
            Terbitkan, cabut, pulihkan, atau hapus sertifikat.
          </p>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            {searchInput}
            <Select value={status} onValueChange={(v) => setFilters(q, v)}>
              <SelectTrigger className="h-10 bg-card sm:w-48" aria-label="Saring status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua status</SelectItem>
                <SelectItem value="valid">Berlaku</SelectItem>
                <SelectItem value="expired">Kedaluwarsa</SelectItem>
                <SelectItem value="revoked">Dicabut</SelectItem>
              </SelectContent>
            </Select>
            {addButton}
          </div>
          {certificateTable}
          <p className="mt-3 text-sm text-muted-foreground">
            Menampilkan {rows.length} dari {withStatus.length} sertifikat
          </p>
        </>
      ) : null}

      {view === "client" ? (
        <>
          <p className="mt-2 text-muted-foreground">
            {clients.length} akun client terdaftar.
          </p>
          <div className="doc-frame mt-8 overflow-x-auto rounded-xl">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5">Nama</TableHead>
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</TableHead>
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 text-right">Jumlah sertifikat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-12 text-center text-muted-foreground">
                      Belum ada client yang mendaftar.
                    </TableCell>
                  </TableRow>
                ) : (
                  clients.map((p) => (
                    <TableRow key={p.id} data-testid="client-row">
                      <TableCell className="px-5 py-4 font-medium">{p.full_name}</TableCell>
                      <TableCell className="py-4 text-muted-foreground">{p.email}</TableCell>
                      <TableCell className="px-5 py-4 text-right">
                        {certificates.filter((c) => c.holder_id === p.id).length}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </>
      ) : null}

      {view === "riwayat" ? (
        <>
          <p className="mt-2 text-muted-foreground">
            {logs.total} pemeriksaan tercatat
            {logs.total > logs.rows.length ? `, menampilkan ${logs.rows.length} terbaru` : ""}.
          </p>
          <div className="doc-frame mt-8 overflow-x-auto rounded-xl">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5">Waktu</TableHead>
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nomor diperiksa</TableHead>
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Oleh</TableHead>
                  <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5">Hasil</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.rows.map((log) => (
                  <TableRow key={log.id} data-testid="log-row">
                    <TableCell className="whitespace-nowrap px-5 py-4">
                      {formatDateTime(log.created_at)}
                    </TableCell>
                    <TableCell className="py-4 font-mono text-sm">{log.code}</TableCell>
                    <TableCell className="whitespace-nowrap py-4">{log.verified_by}</TableCell>
                    <TableCell className="px-5 py-4">
                      <StatusBadge status={toVerifyStatus(log.result)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : null}

      <AddDialog open={addOpen} onOpenChange={setAddOpen} />

      <Dialog open={toRevoke !== null} onOpenChange={(o) => !o && setToRevoke(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cabut sertifikat {toRevoke?.code}?</DialogTitle>
            <DialogDescription>
              Sertifikat milik {toRevoke?.holder_name} akan tampil sebagai dicabut saat
              diverifikasi.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!toRevoke) return;
              const cert = toRevoke;
              setRevoked.mutate(
                { id: cert.id, revoked: true, reason: reason.trim() || "Dicabut oleh penerbit" },
                { onSuccess: () => toast.success(`${cert.code} dicabut`) },
              );
              setToRevoke(null);
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="alasan">Alasan pencabutan</Label>
              <Input
                id="alasan"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={160}
                placeholder="Contoh: data peserta tidak sesuai"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setToRevoke(null)}>
                Batal
              </Button>
              <Button type="submit" variant="destructive">
                Cabut sertifikat
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus sertifikat {toDelete?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              Sertifikat ini akan dihapus permanen dan tidak lagi ditemukan saat diverifikasi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!toDelete) return;
                const cert = toDelete;
                remove.mutate(cert.id, {
                  onSuccess: () => toast.success(`${cert.code} dihapus`),
                });
                setToDelete(null);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardShell>
  );
}

const newCertificateSchema = z
  .object({
    holder_name: z.string().trim().min(2, "Isi nama pemilik sertifikat.").max(120),
    title: z.string().trim().min(2, "Isi nama program.").max(160),
    issuer: z.string().trim().min(2, "Isi nama penerbit.").max(160),
    issued_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal terbit wajib diisi."),
    expires_at: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable(),
  })
  .refine((v) => v.expires_at === null || v.expires_at > v.issued_at, {
    message: "Tanggal berakhir harus setelah tanggal terbit.",
  });

function AddDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const queryClient = useQueryClient();
  const { data: profiles } = useSuspenseQuery(profilesQuery);
  const [holderId, setHolderId] = useState(NO_ACCOUNT);
  const [holderName, setHolderName] = useState("");
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const issue = useMutation({
    mutationFn: async (input: z.infer<typeof newCertificateSchema> & { holder_id: string | null }) => {
      const { data, error: err } = await supabase
        .from("certificates")
        .insert(input)
        .select("code")
        .single();
      if (err) throw err;
      return data.code;
    },
    onSuccess: async (code) => {
      await queryClient.invalidateQueries({ queryKey: ["certificates"] });
      toast.success(`Sertifikat ${code} diterbitkan`);
      setHolderId(NO_ACCOUNT);
      setHolderName("");
      setTitle("");
      setIssuer("");
      setIssuedAt("");
      setExpiresAt("");
      setError(null);
      onOpenChange(false);
    },
    onError: () => setError("Sertifikat gagal disimpan. Silakan coba lagi."),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = newCertificateSchema.safeParse({
      holder_name: holderName,
      title,
      issuer,
      issued_at: issuedAt,
      expires_at: expiresAt || null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa kembali isian Anda.");
      return;
    }
    setError(null);
    issue.mutate({ ...parsed.data, holder_id: holderId === NO_ACCOUNT ? null : holderId });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah sertifikat baru</DialogTitle>
          <DialogDescription>Nomor sertifikat dibuat otomatis oleh sistem.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="akun">Akun pemilik</Label>
            <Select
              value={holderId}
              onValueChange={(v) => {
                setHolderId(v);
                const picked = profiles.find((p) => p.id === v);
                if (picked) setHolderName(picked.full_name);
              }}
            >
              <SelectTrigger id="akun">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_ACCOUNT}>Tanpa akun (isi nama saja)</SelectItem>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name} — {p.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Pilih akun agar sertifikat muncul di dasbor pemiliknya.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pemilik">Nama pemilik di sertifikat</Label>
            <Input id="pemilik" value={holderName} maxLength={120} onChange={(e) => setHolderName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="program">Nama program / sertifikat</Label>
            <Input id="program" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="penerbit">Penerbit</Label>
            <Input id="penerbit" value={issuer} maxLength={160} onChange={(e) => setIssuer(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="terbit">Tanggal terbit</Label>
              <Input id="terbit" type="date" value={issuedAt} onChange={(e) => setIssuedAt(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="berakhir">Berlaku sampai (opsional)</Label>
              <Input id="berakhir" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={issue.isPending}>
              Terbitkan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
