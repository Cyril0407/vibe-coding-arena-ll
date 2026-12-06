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
      // La présentation (page d'accueil, même origine) affiche l'appli de démo dans son téléphone.
      // Seul /demo s'ouvre dans un cadre, et uniquement depuis le site lui-même.
      // Le diaporama s'ouvre dans une fenêtre flottante de la présentation.
      { source: "/presentation/flamel-diaporama.pdf", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ] },
      { source: "/demo", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ] },
    ];
  },
  // La page d'accueil est la présentation de Flamel, un seul fichier statique.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/presentation/flamel.html" }], afterFiles: [], fallback: [] };
  },
  async redirects() {
    // Ancienne adresse de la présentation : les liens déjà partagés gardent leur ?world=… et leur #écran.
    const moved = [{ source: "/worlds/maquette.html", destination: "/", permanent: true }];
    if (process.env.VERCEL_ENV !== "production") return moved;
    return [...moved, ...workshopPages.map((source) => ({ source, destination: "/", permanent: false }))];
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
