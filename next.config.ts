import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Pages d'atelier de Fred (planches d'assets, catalogue des packs) : visibles sur les
// prévisualisations Vercel, absentes de la production que le jury ouvre (décision de Cyril, PR #13).
const workshopPages = ["/worlds/preview.html", "/worlds/packs.html", "/worlds/:world/preview.html"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // La présentation (/worlds/maquette.html, même origine) affiche l'appli de démo dans son téléphone.
      // Seul /demo s'ouvre dans un cadre, et uniquement depuis le site lui-même.
      { source: "/demo", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ] },
    ];
  },
  async redirects() {
    if (process.env.VERCEL_ENV !== "production") return [];
    return workshopPages.map((source) => ({ source, destination: "/worlds/maquette.html", permanent: false }));
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
