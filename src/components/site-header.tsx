import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import { SealMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { dashboardPath, useAuth } from "@/hooks/use-auth";
import { APP_NAME } from "@/lib/certificates";

const navLink =
  "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function SiteHeader() {
  const { user, ready, role, fullName, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <SealMark className="size-8 shrink-0 text-primary" />
          <span className="truncate font-display text-xl font-semibold tracking-tight">
            {APP_NAME}
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1" aria-label="Navigasi utama">
          <Link
            to="/"
            className={navLink}
            activeProps={{ className: "text-foreground" }}
            activeOptions={{ exact: true }}
          >
            Verifikasi
          </Link>
          {ready && user ? (
            <>
              {role ? (
                <Link
                  to={dashboardPath(role)}
                  className={navLink}
                  activeProps={{ className: "text-foreground" }}
                >
                  {role === "admin" ? "Dasbor Admin" : "Sertifikat Saya"}
                </Link>
              ) : null}
              <span className="hidden max-w-40 truncate px-2 text-sm text-muted-foreground md:inline">
                {fullName ?? user.email}
              </span>
              <Button variant="outline" size="sm" onClick={() => void signOut()}>
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Keluar</span>
                <span className="sr-only sm:hidden">Keluar</span>
              </Button>
            </>
          ) : ready ? (
            <Button asChild size="sm">
              <Link to="/auth">Masuk</Link>
            </Button>
          ) : (
            <span className="h-8 w-16" aria-hidden="true" />
          )}
        </nav>
      </div>
    </header>
  );
}
