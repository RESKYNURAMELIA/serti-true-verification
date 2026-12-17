import { cn } from "@/lib/utils";

/** Certificate sheet with a check badge. Uses currentColor for the sheet and the gold token for the badge. */
export function SealMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <rect x="7" y="6" width="30" height="36" rx="5" stroke="currentColor" strokeWidth="3" />
      <path d="M14 16h16M14 23h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="33" cy="33" r="10" fill="var(--gold)" stroke="var(--logo-ring, var(--background))" strokeWidth="2.5" />
      <path d="M28.5 33.2l3.2 3.2 5.2-6" stroke="var(--primary-foreground)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <SealMark className="size-8 shrink-0" />
      <span className="truncate font-display text-xl font-semibold tracking-tight">VeriSert</span>
    </span>
  );
}
