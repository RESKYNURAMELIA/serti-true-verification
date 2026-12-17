export function SealMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3.2 3.4" />
      <circle cx="24" cy="24" r="14.5" fill="currentColor" />
      <path
        d="M17.5 24.5l4.6 4.6 8.6-9.6"
        stroke="var(--background)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
