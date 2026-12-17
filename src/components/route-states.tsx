import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold">Halaman ini gagal dimuat</h1>
      <p className="mt-2 text-muted-foreground">
        Terjadi kendala saat mengambil data. Silakan coba lagi.
      </p>
      <div className="mt-6 flex gap-2">
        <Button
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Coba lagi
        </Button>
        <Button asChild variant="outline">
          <Link to="/">Ke beranda</Link>
        </Button>
      </div>
    </main>
  );
}

export function RouteNotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold">Halaman tidak ditemukan</h1>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/">Ke beranda</Link>
      </Button>
    </main>
  );
}
