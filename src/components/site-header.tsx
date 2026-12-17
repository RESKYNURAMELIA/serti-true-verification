import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, LogOut } from "lucide-react";

import { Wordmark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { dashboardPath, useAuth } from "@/hooks/use-auth";

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Dashboards bring their own sidebar, so the public navbar and footer stay out of them. */
export function useIsDashboard(): boolean {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return pathname.startsWith("/admin") || pathname.startsWith("/client");
}

function NavLinks() {
  return (
    <>
      <Link
        to="/"
        className={navLink}
        activeProps={{ className: "text-foreground" }}
        activeOptions={{ exact: true, includeHash: false }}
      >
        Beranda
      </Link>
      <Link to="/" hash="verifikasi" className={navLink}>
        Verifikasi
      </Link>
      <Link to="/tentang" className={navLink} activeProps={{ className: "text-foreground" }}>
        Tentang
      </Link>
    </>
  );
}

export function SiteHeader() {
  const { user, ready, role, signOut } = useAuth();
  if (useIsDashboard()) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="min-w-0 rounded-md text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label="VeriSert, ke beranda">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          <NavLinks />
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {ready && user ? (
            <>
              {role ? (
                <Button asChild size="sm">
                  <Link to={dashboardPath(role)}>
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                </Button>
              ) : null}
              <Button variant="outline" size="sm" onClick={() => void signOut()} aria-label="Keluar">
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </>
          ) : ready ? (
            <Button asChild size="sm" className="px-5">
              <Link to="/auth">Masuk</Link>
            </Button>
          ) : (
            <span className="h-8 w-20" aria-hidden="true" />
          )}
        </div>
      </div>
      <nav
        className="flex items-center justify-center gap-1 border-t border-border md:hidden"
        aria-label="Navigasi utama"
      >
        <NavLinks />
      </nav>
    </header>
  );
}
