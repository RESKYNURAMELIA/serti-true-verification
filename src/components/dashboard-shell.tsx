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

      <main className="hero-glow min-w-0 px-4 py-8 sm:px-8 lg:py-10">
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
    <div className="doc-frame flex items-start justify-between gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50">
      <div className="min-w-0">
        <dt className="truncate text-sm font-medium text-muted-foreground">{label}</dt>
        <dd className="mt-2 font-display text-4xl font-semibold leading-none tracking-tight">
          {value}
        </dd>
      </div>
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tone)}>
        {icon}
      </span>
    </div>
  );
}

/** Navy greeting card at the top of a dashboard. */
export function WelcomeBanner({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow: string;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-9">
      <span
        className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full border border-gold/30"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-4 -top-12 size-40 rounded-full border border-gold/20"
        aria-hidden="true"
      />
      <div className="relative grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">{eyebrow}</p>
          <h1 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-primary-foreground/70">{text}</p>
        </div>
        {action}
      </div>
    </section>
  );
}
