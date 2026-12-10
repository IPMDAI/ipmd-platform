/**
 * Test de fumée (CI) : démarre la version compilée, vérifie que les pages clés
 * répondent sans erreur serveur et que les en-têtes de sécurité sont présents.
 *   npm run build && node scripts/ci-smoke.mjs
 */
import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "3999";
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = (process.env.SMOKE_PAGES ?? "/,/connexion,/admission,/ultraboost,/espace").split(",");
const REQUIRED = {
  "content-security-policy": /default-src 'self'.*frame-ancestors 'self'.*object-src 'none'/,
  "x-frame-options": /^SAMEORIGIN$/,
  "x-content-type-options": /^nosniff$/,
  "referrer-policy": /^strict-origin-when-cross-origin$/,
  "permissions-policy": /camera=\(\)/,
};

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT], { stdio: "ignore" });
let failures = 0;
try {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) {
    try { await fetch(BASE, { redirect: "manual" }); up = true; } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  if (!up) throw new Error("le serveur n'a pas démarré");
  for (const p of PAGES) {
    const res = await fetch(BASE + p, { redirect: "manual" });
    const problems = [];
    if (res.status >= 500) problems.push(`HTTP ${res.status}`);
    for (const [h, re] of Object.entries(REQUIRED)) if (!re.test(res.headers.get(h) ?? "")) problems.push(`en-tête ${h} absent ou incorrect`);
    if (res.headers.get("x-powered-by")) problems.push("x-powered-by exposé");
    failures += problems.length;
    console.log(`${problems.length ? "✗" : "✓"} ${p} (HTTP ${res.status})${problems.length ? " — " + problems.join(", ") : ""}`);
  }
} catch (e) {
  failures++;
  console.error("✗", e.message);
} finally {
  server.kill();
}
console.log(failures ? `\n${failures} problème(s)` : "\nPages et en-têtes de sécurité conformes.");
process.exitCode = failures ? 1 : 0;
