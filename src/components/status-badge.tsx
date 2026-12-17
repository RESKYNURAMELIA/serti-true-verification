import type { VerifyStatus } from "@/lib/certificates";
import { cn } from "@/lib/utils";

export const STATUS_LABEL: Record<VerifyStatus, string> = {
  valid: "Berlaku",
  expired: "Kedaluwarsa",
  revoked: "Dicabut",
  not_found: "Tidak ditemukan",
};

const STYLE: Record<VerifyStatus, string> = {
  valid: "border-success/30 bg-success/10 text-success",
  expired: "border-warning/40 bg-warning/15 text-warning-foreground",
  revoked: "border-destructive/30 bg-destructive/10 text-destructive",
  not_found: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function StatusBadge({ status, className }: { status: VerifyStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold",
        STYLE[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}
