"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputBase } from "@/components/forms/FormField";
import { ActionButton } from "@/components/ui/Button";

/** Saisie du code TOTP (2e facteur) puis accès à l'espace. */
export function MfaChallenge() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    if (!supabase) return;
    setPending(true);
    try {
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) throw listError;
      const factors = data?.totp ?? [];
      if (!factors.length) throw new Error("Aucune application d'authentification n'est enregistrée sur ce compte.");
      // Plusieurs applications possibles (ex. téléphone + appareil de secours) : on essaie chacune.
      let ok = false;
      for (const f of factors) {
        const { error: vErr } = await supabase.auth.mfa.challengeAndVerify({ factorId: f.id, code: code.trim() });
        if (!vErr) { ok = true; break; }
      }
      if (!ok) throw new Error("Code incorrect ou expiré. Vérifiez l'heure de votre téléphone et réessayez.");
      window.location.assign("/espace");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Vérification impossible.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        autoFocus
        aria-label="Code à 6 chiffres"
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        className={`${inputBase} text-center text-2xl tracking-[0.5em]`}
      />
      {error && <p className="text-sm font-semibold text-ipmd-red" role="alert">{error}</p>}
      <ActionButton type="submit" size="lg" className="w-full" disabled={pending || code.length !== 6}>
        {pending ? "Vérification…" : "Valider"}
      </ActionButton>
    </form>
  );
}
