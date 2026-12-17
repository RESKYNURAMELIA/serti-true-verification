import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { normalizeCode } from "@/lib/certificates";

const EXAMPLES = ["VS-2024-0001", "VS-2024-0002", "VS-2025-0005", "VS-2020-9999"];

/** Certificate number form: records the check, then opens the result page. */
export function VerifyForm({ showExamples = false }: { showExamples?: boolean }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const kode = normalizeCode(code);
    if (!kode) {
      setError("Masukkan nomor sertifikat terlebih dahulu.");
      return;
    }
    // Logged for the admin's history; the result page does not depend on it.
    void supabase
      .rpc("record_verification", { _code: kode })
      .then(() => queryClient.invalidateQueries({ queryKey: ["logs"] }));
    void navigate({ to: "/verifikasi/$kode", params: { kode } });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={id} className="text-sm font-medium">
        Nomor sertifikat
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <Input
          id={id}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }}
          placeholder="VS-2024-0001"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-12 bg-card font-mono text-base uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
        />
        <Button type="submit" size="lg" className="h-12 shrink-0 px-6">
          <Search className="size-4" />
          Verifikasi
        </Button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {showExamples ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Contoh nomor:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setCode(ex);
                setError(null);
              }}
              className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs text-foreground transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {ex}
            </button>
          ))}
        </div>
      ) : null}
    </form>
  );
}
