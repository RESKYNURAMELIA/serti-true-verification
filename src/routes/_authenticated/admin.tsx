import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Ban, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: Record<string, unknown>): { q?: string; status?: string } => {
    const q = search["q"];
    const status = search["status"];
    return {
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

  const stats = [
    { label: "Total sertifikat", value: withStatus.length },
    { label: "Berlaku", value: count("valid") },
    { label: "Kedaluwarsa", value: count("expired") },
    { label: "Dicabut", value: count("revoked") },
    { label: "Total verifikasi", value: logs.total },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Dasbor admin
          </p>
          <h1 className="mt-2 truncate font-display text-4xl font-semibold tracking-tight">
            Kelola sertifikat
          </h1>
        </div>
        <Button onClick={() => setAddOpen(true)} className="shrink-0">
          <Plus className="size-4" />
          <span className="hidden sm:inline">Terbitkan sertifikat</span>
          <span className="sm:hidden">Terbitkan</span>
        </Button>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 font-display text-3xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Tabs defaultValue="sertifikat" className="mt-8">
        <TabsList>
          <TabsTrigger value="sertifikat">Sertifikat</TabsTrigger>
          <TabsTrigger value="riwayat">Riwayat verifikasi</TabsTrigger>
        </TabsList>

        <TabsContent value="sertifikat" className="mt-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Cari sertifikat"
                placeholder="Cari nomor, nama, atau program"
                value={q}
                onChange={(e) => setFilters(e.target.value, status)}
                className="bg-card pl-9"
              />
            </div>
            <Select value={status} onValueChange={(v) => setFilters(q, v)}>
              <SelectTrigger className="bg-card sm:w-48" aria-label="Saring status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua status</SelectItem>
                <SelectItem value="valid">Berlaku</SelectItem>
                <SelectItem value="expired">Kedaluwarsa</SelectItem>
                <SelectItem value="revoked">Dicabut</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Pemilik</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Terbit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                      Tidak ada sertifikat yang cocok.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map(({ cert, status: s }) => (
                    <TableRow key={cert.id} data-testid="cert-row">
                      <TableCell>
                        <Link
                          to="/verifikasi/$kode"
                          params={{ kode: cert.code }}
                          className="whitespace-nowrap font-mono text-sm underline-offset-4 hover:underline"
                        >
                          {cert.code}
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium">
                        {cert.holder_name}
                        {cert.holder_id ? null : (
                          <span className="block text-xs font-normal text-muted-foreground">
                            Tanpa akun
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="min-w-56">
                        {cert.title}
                        <span className="block text-xs text-muted-foreground">{cert.issuer}</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDate(cert.issued_at)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={s} />
                      </TableCell>
                      <TableCell>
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
          <p className="mt-3 text-sm text-muted-foreground">
            Menampilkan {rows.length} dari {withStatus.length} sertifikat
          </p>
        </TabsContent>

        <TabsContent value="riwayat" className="mt-4">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Nomor diperiksa</TableHead>
                  <TableHead>Oleh</TableHead>
                  <TableHead>Hasil</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.rows.map((log) => (
                  <TableRow key={log.id} data-testid="log-row">
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{log.code}</TableCell>
                    <TableCell className="whitespace-nowrap">{log.verified_by}</TableCell>
                    <TableCell>
                      <StatusBadge status={toVerifyStatus(log.result)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {logs.total > logs.rows.length ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Menampilkan {logs.rows.length} verifikasi terbaru dari {logs.total}.
            </p>
          ) : null}
        </TabsContent>
      </Tabs>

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
    </main>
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
          <DialogTitle>Terbitkan sertifikat baru</DialogTitle>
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
