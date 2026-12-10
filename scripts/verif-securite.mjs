/**
 * Contrôle de cohérence sécurité (LECTURE SEULE) entre le dépôt et une base Supabase.
 * Exécute supabase/_SECU_*_verification.sql et échoue si un contrôle n'est pas « true ».
 *   node scripts/verif-securite.mjs            → projet de NEXT_PUBLIC_SUPABASE_URL (.env.local), via Management API
 *   VERIF_ENV_FILE=chemin/.env.local node scripts/verif-securite.mjs → autre fichier de configuration
 *   VERIF_DB_CONTAINER=nom node scripts/verif-securite.mjs → base Docker locale (banc)
 * Le jeton SUPABASE_ACCESS_TOKEN n'est jamais affiché.
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const files = fs.readdirSync("supabase").filter((f) => /^_SECU_.*_verification\.sql$/.test(f)).sort();
const ENV_FILE = process.env.VERIF_ENV_FILE ?? ".env.local";
const env = fs.existsSync(ENV_FILE)
  ? Object.fromEntries(fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]))
  : {};
const get = (k) => process.env[k] ?? env[k];

async function run(sql) {
  const s = sql.replace(/--.*$/gm, "").trim().replace(/;\s*$/, "");
  if (!/^select\b/i.test(s) || s.includes(";")) throw new Error("Contrôle refusé : une seule requête SELECT est autorisée.");
  const container = process.env.VERIF_DB_CONTAINER;
  if (container) {
    const out = execFileSync("docker", ["exec", "-i", container, "psql", "-U", "postgres", "-At", "-F", "\t", "-v", "ON_ERROR_STOP=1", "--set", "default_transaction_read_only=on", "-c", `set default_transaction_read_only = on; copy (select row_to_json(x) from (${s}) x) to stdout`]).toString().trim();
    return JSON.parse(out.split("\n").pop());
  }
  const ref = (get("NEXT_PUBLIC_SUPABASE_URL") ?? "").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  if (!ref || !get("SUPABASE_ACCESS_TOKEN")) throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_ACCESS_TOKEN manquant.");
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${get("SUPABASE_ACCESS_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: s, read_only: true }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json())[0];
}

let failed = 0;
for (const f of files) {
  const row = await run(fs.readFileSync(`supabase/${f}`, "utf8"));
  for (const [k, v] of Object.entries(row)) {
    if (v !== true) failed++;
    console.log(`${v === true ? "✓" : "✗"} ${f.replace(/_verification\.sql$/, "")} · ${k}`);
  }
}
console.log(failed ? `\n${failed} contrôle(s) en échec` : "\nTous les contrôles de sécurité sont conformes.");
process.exitCode = failed ? 1 : 0;
