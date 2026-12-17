import { describe, expect, it } from "vitest";

import { getStatus, normalizeCode } from "@/lib/certificates";

const base = { revoked: false, expires_at: "2026-01-01" as string | null };

describe("certificate status", () => {
  it("is valid up to and including the expiry date", () => {
    expect(getStatus(base, "2026-01-01")).toBe("valid");
  });

  it("is expired the day after the expiry date", () => {
    expect(getStatus(base, "2026-01-02")).toBe("expired");
  });

  it("never expires without an expiry date", () => {
    expect(getStatus({ ...base, expires_at: null }, "2099-01-01")).toBe("valid");
  });

  it("shows revoked even when also expired", () => {
    expect(getStatus({ ...base, revoked: true }, "2030-01-01")).toBe("revoked");
  });
});

describe("certificate number", () => {
  it("is matched regardless of case and spaces", () => {
    expect(normalizeCode("  vs-2024-0001 ")).toBe("VS-2024-0001");
  });
});
