// Shared types and the pure verification rules. Browser-safe.
import type { Tables } from "@/integrations/supabase/types";

export const APP_NAME = "VeriSert";

export type Role = "admin" | "client";
export type Certificate = Tables<"certificates">;
export type VerificationLog = Tables<"verification_logs">;

/** What anyone may see about one certificate after entering its number. */
export interface PublicCertificate {
  code: string;
  holder_name: string;
  title: string;
  issuer: string;
  issued_at: string;
  expires_at: string | null;
  revoked: boolean;
  revoked_reason: string | null;
}

export type CertStatus = "valid" | "expired" | "revoked";
export type VerifyStatus = CertStatus | "not_found";

/** Codes are compared without spaces and without regard to letter case. */
export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/\s+/g, "");
}

export function todayISO(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Revoked wins over expired; a certificate is still valid on its expiry date.
 * Keep in sync with record_verification() in the database.
 */
export function getStatus(
  cert: Pick<PublicCertificate, "revoked" | "expires_at">,
  today: string,
): CertStatus {
  if (cert.revoked) return "revoked";
  if (cert.expires_at !== null && today > cert.expires_at) return "expired";
  return "valid";
}

export function toVerifyStatus(value: string): VerifyStatus {
  return value === "valid" || value === "expired" || value === "revoked" ? value : "not_found";
}

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** "2026-12-17" -> "17 Desember 2026"; identical on server and browser. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = MONTHS[Number(m) - 1];
  if (!y || !d || !month) return iso;
  return `${Number(d)} ${month} ${y}`;
}

export function formatDateTime(iso: string): string {
  const utc = new Date(iso).toISOString();
  return `${formatDate(utc)}, ${utc.slice(11, 16)} UTC`;
}
