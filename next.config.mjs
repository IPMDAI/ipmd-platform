/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const supabaseWs = supabaseUrl.replace(/^http/, "ws");

// ── En-têtes de sécurité HTTP (toutes les pages) ─────────────────────────────
// CSP : scripts/styles du site uniquement (inline requis par Next.js), images https,
// vidéos du site et de Supabase, API Supabase (+ temps réel), lecteur YouTube sans cookies.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `media-src 'self' blob: ${supabaseUrl}`.trim(),
  `connect-src 'self' ${supabaseUrl} ${supabaseWs}`.trim(),
  "frame-src 'self' blob: https://www.youtube-nocookie.com https://www.youtube.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  experimental: {
    // Permet l'upload de fichiers (PDF / PowerPoint) via Server Actions.
    serverActions: { bodySizeLimit: "15mb" },
  },
  images: {
    // Domaines autorisés pour les images distantes (Supabase Storage, etc.).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
