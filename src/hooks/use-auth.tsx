import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { Role } from "@/lib/certificates";

interface AuthValue {
  /** False until the saved session has been read in the browser. */
  ready: boolean;
  user: User | null;
  /** Null while signed out or while the role is still loading. */
  role: Role | null;
  fullName: string | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** The app's single auth subscriber; mount once in __root.tsx. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Deferred: backend calls made inside this callback can stall the auth client.
      setTimeout(() => {
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  const userId = user?.id;
  const me = useQuery({
    queryKey: ["me", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const id = userId ?? "";
      const [roles, profile] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", id),
        supabase.from("profiles").select("full_name").eq("id", id).maybeSingle(),
      ]);
      if (roles.error) throw roles.error;
      const role: Role = roles.data.some((r) => r.role === "admin") ? "admin" : "client";
      return { role, fullName: profile.data?.full_name ?? null };
    },
  });

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      user,
      role: user ? (me.data?.role ?? null) : null,
      fullName: user ? (me.data?.fullName ?? null) : null,
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
        await navigate({ to: "/auth", replace: true });
      },
    }),
    [ready, user, me.data, queryClient, navigate],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

export function dashboardPath(role: Role): "/admin" | "/client" {
  return role === "admin" ? "/admin" : "/client";
}
