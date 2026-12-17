import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/logo";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

/** Class for one sidebar menu entry. */
export function sideLink(active: boolean): string {
  return cn(
    "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
    active
      ? "bg-sidebar-accent text-sidebar-accent-foreground"
      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
  );
}

/** Navy sidebar (a top bar on phones) around a dashboard page. */
export function DashboardShell({
  nav,
  roleLabel,
  children,
}: {
  nav: ReactNode;
  roleLabel: string;
  children: ReactNode;
}) {
  const { user, fullName, signOut } = useAuth();
  const name = fullName ?? user?.email ?? "";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground [--logo-ring:var(--sidebar)] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
          <Link to="/" className="min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar-ring" aria-label="VeriSert, ke beranda">
            <Wordmark />
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className={cn(sideLink(false), "lg:hidden")}
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
          aria-label="Menu dasbor"
        >
          {nav}
        </nav>

        <div className="hidden border-t border-sidebar-border p-3 lg:block">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{name}</span>
              <span className="block text-xs text-sidebar-foreground/60">{roleLabel}</span>
            </span>
          </div>
          <button type="button" onClick={() => void signOut()} className={cn(sideLink(false), "mt-1 w-full")}>
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = "text-primary bg-secondary",
}: {
  label: string;
  value: number;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <div className="doc-frame flex items-center gap-4 rounded-xl p-5">
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", tone)}>
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="truncate text-sm text-muted-foreground">{label}</dt>
        <dd className="text-2xl font-semibold tracking-tight">{value}</dd>
      </div>
    </div>
  );
}
