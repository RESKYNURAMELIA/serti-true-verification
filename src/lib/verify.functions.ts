import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { PublicCertificate } from "./certificates";
import { createPublicClient } from "./public-client.server";

/** Public: looks up exactly one certificate by its number. Returns null when it is not registered. */
export const lookupCertificate = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ code: z.string().min(1).max(60) }).parse(d))
  .handler(async ({ data }): Promise<PublicCertificate | null> => {
    const { data: rows, error } = await createPublicClient().rpc("verify_certificate", {
      _code: data.code,
    });
    if (error) {
      console.error("verify_certificate failed", error);
      throw new Error("Verifikasi tidak dapat dilakukan saat ini.");
    }
    const row = rows[0];
    if (!row) return null;
    return {
      code: row.code,
      holder_name: row.holder_name,
      title: row.title,
      issuer: row.issuer,
      issued_at: row.issued_at,
      expires_at: (row.expires_at as string | null) ?? null,
      revoked: row.revoked,
      revoked_reason: (row.revoked_reason as string | null) ?? null,
    };
  });
