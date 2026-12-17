import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { lookupCertificate } from "./verify.functions";

export const verifyQuery = (code: string) =>
  queryOptions({
    queryKey: ["verify", code],
    queryFn: () => lookupCertificate({ data: { code } }),
  });

/** Admin: every certificate. Access rules return only what the caller may see. */
export const certificatesQuery = queryOptions({
  queryKey: ["certificates", "all"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("issued_at", { ascending: false })
      .order("code", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const myCertificatesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["certificates", "mine", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certificates")
        .select("*")
        .eq("holder_id", userId)
        .order("issued_at", { ascending: false })
        .order("code", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

/** Admin: the 100 latest checks plus the total number of checks. */
export const logsQuery = queryOptions({
  queryKey: ["logs"],
  queryFn: async () => {
    const { data, error, count } = await supabase
      .from("verification_logs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id")
      .limit(100);
    if (error) throw error;
    return { rows: data, total: count ?? data.length };
  },
});

/** Admin: registered accounts, to pick a certificate holder. */
export const profilesQuery = queryOptions({
  queryKey: ["profiles"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .order("full_name")
      .order("id");
    if (error) throw error;
    return data;
  },
});
