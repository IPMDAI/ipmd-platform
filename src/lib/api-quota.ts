import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Quotas des API d'IA (limites de débit et de consommation), comptés en base
 * via la fonction `api_quota_consume` (rôle service uniquement).
 * Les adresses IP ne sont jamais stockées : seulement une empreinte salée.
 */
export type QuotaRule = { key: string; windowSeconds: number; limit: number };

export const MINUTE = 60;
export const HOUR = 3600;
export const DAY = 86400;

/** Empreinte non réversible de l'adresse IP du visiteur (jamais l'IP en clair). */
export function visitorFingerprint(headers: Headers): string {
  const ip =
    headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "inconnu";
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "ipmd";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Consomme une unité sur chaque règle. `ok:false` → refuser l'appel
 * (`retryAfter` = secondes avant réouverture). Si le compteur est
 * indisponible, l'appel est autorisé (les plafonds de taille restent actifs).
 */
export async function consumeQuota(rules: QuotaRule[]): Promise<{ ok: true } | { ok: false; retryAfter: number }> {
  const admin = createAdminClient();
  if (!admin) return { ok: true };
  const { data, error } = await admin.rpc("api_quota_consume", {
    p_keys: rules.map((r) => r.key),
    p_windows: rules.map((r) => r.windowSeconds),
    p_limits: rules.map((r) => r.limit),
  });
  if (error) {
    console.error("api_quota_consume:", error.message);
    return { ok: true };
  }
  const wait = Number(data ?? 0);
  return wait > 0 ? { ok: false, retryAfter: wait } : { ok: true };
}

/** Réponse HTTP 429 standard (le message est affiché tel quel dans les assistants). */
export function quotaExceeded(retryAfter: number, message: string): Response {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}

/** Limite le volume total de texte envoyé au modèle (en caractères), en gardant les messages les plus récents. */
export function capTotalChars<T extends { content: string }>(messages: T[], maxChars: number): T[] {
  const out: T[] = [];
  let total = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    total += messages[i].content.length;
    if (total > maxChars && out.length > 0) break;
    out.unshift(messages[i]);
  }
  return out;
}
