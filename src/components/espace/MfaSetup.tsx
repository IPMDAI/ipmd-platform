"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputBase } from "@/components/forms/FormField";
import { ActionButton } from "@/components/ui/Button";

type Factor = { id: string; friendly_name?: string; status: string; created_at: string };
type Enrolling = { id: string; qr: string; secret: string };

/** Activation / gestion de la double authentification (TOTP, application d'authentification). */
export function MfaSetup() {
  const [factors, setFactors] = useState<Factor[] | null>(null);
  const [enrolling, setEnrolling] = useState<Enrolling | null>(null);
  const [name, setName] = useState("Téléphone principal");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const { data } = await supabase.auth.mfa.listFactors();
    setFactors(((data?.all ?? []) as Factor[]).filter((f) => f.status === "verified"));
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function start() {
    setMsg(null);
    const supabase = createClient();
    if (!supabase) return;
    setPending(true);
    // Une tentative abandonnée laisse un facteur « non vérifié » : on le retire avant d'en créer un nouveau.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of (list?.all ?? []).filter((x) => x.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `${name.trim() || "Application"} (${new Date().toLocaleDateString("fr-FR")})` });
    setPending(false);
    if (error || !data) return setMsg({ ok: false, text: error?.message ?? "Activation impossible pour le moment." });
    setEnrolling({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!enrolling) return;
    const supabase = createClient();
    if (!supabase) return;
    setPending(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enrolling.id, code: code.trim() });
    setPending(false);
    if (error) return setMsg({ ok: false, text: "Code incorrect. Vérifiez l'heure du téléphone et saisissez le code affiché maintenant." });
    setEnrolling(null);
    setCode("");
    setMsg({ ok: true, text: "Double authentification activée. Le code sera demandé à chaque connexion." });
    await load();
  }

  async function remove(f: Factor) {
    if (!window.confirm(`Retirer « ${f.friendly_name ?? "cette application"} » ?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id });
    setMsg(error ? { ok: false, text: "Retrait impossible : reconnectez-vous avec votre code, puis réessayez." } : { ok: true, text: "Application retirée." });
    await load();
  }

  if (factors === null) return <p className="text-sm text-black/50">Chargement…</p>;

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl p-5 ring-1 ${factors.length ? "bg-green-50 ring-green-200" : "bg-amber-50 ring-amber-200"}`}>
        <p className="font-bold text-ipmd-black">
          {factors.length ? "✅ Double authentification active" : "⚠️ Double authentification non activée"}
        </p>
        {factors.length > 0 && (
          <ul className="mt-3 space-y-2">
            {factors.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 text-sm">
                <span>📱 {f.friendly_name ?? "Application"}</span>
                <button type="button" onClick={() => remove(f)} className="font-semibold text-ipmd-red underline">Retirer</button>
              </li>
            ))}
          </ul>
        )}
        {factors.length === 1 && (
          <p className="mt-3 text-sm text-black/60">
            Conseil : ajoutez une 2e application (autre téléphone ou gestionnaire de mots de passe) pour ne jamais perdre l&apos;accès.
          </p>
        )}
      </div>

      {!enrolling ? (
        <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
          <label className="text-sm font-semibold text-ipmd-black" htmlFor="mfa-name">Nom de l&apos;appareil</label>
          <input id="mfa-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={`${inputBase} mt-1`} />
          <ActionButton type="button" className="mt-4" onClick={start} disabled={pending}>
            {factors.length ? "Ajouter une application de secours" : "Activer la double authentification"}
          </ActionButton>
        </div>
      ) : (
        <form onSubmit={confirm} className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
          <p className="text-sm font-semibold text-ipmd-black">1. Scannez ce QR code avec votre application d&apos;authentification</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enrolling.qr} alt="QR code de configuration" width={200} height={200} className="mx-auto my-4 rounded-lg bg-white p-2" />
          <p className="text-xs text-black/55">
            Impossible de scanner ? Saisissez cette clé dans l&apos;application :{" "}
            <code className="break-all rounded bg-ipmd-light px-1.5 py-0.5 font-mono">{enrolling.secret}</code>
          </p>
          <p className="mt-4 text-sm font-semibold text-ipmd-black">2. Saisissez le code à 6 chiffres affiché</p>
          <input
            inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required aria-label="Code à 6 chiffres"
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={`${inputBase} mt-1 text-center text-xl tracking-[0.4em]`}
          />
          <div className="mt-4 flex gap-3">
            <ActionButton type="submit" disabled={pending || code.length !== 6}>Confirmer</ActionButton>
            <ActionButton type="button" variant="ghost" onClick={() => { setEnrolling(null); setCode(""); }}>Annuler</ActionButton>
          </div>
        </form>
      )}

      {msg && <p className={`text-sm font-semibold ${msg.ok ? "text-green-700" : "text-ipmd-red"}`} role="status">{msg.text}</p>}
    </div>
  );
}
