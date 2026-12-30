import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").origin;
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

// No nonces: they are incompatible with the prerendered pages, so inline scripts stay allowed.
const contentSecurityPolicy = [
  "default-src 'self'",
  // wasm-unsafe-eval: the text recognition that reads an uploaded label is WebAssembly, served from this site.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  // blob: lets three.js read the label pictures packed inside the 3D bottle models (GLTFLoader fetches them).
  `connect-src 'self' blob: ${apiOrigin}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Sent with every answer, the price box for other websites included. */
const everywhere = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Old Flash and PDF plug-ins look for a policy file here: there is none.
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), midi=(), display-capture=()" },
];

const nextConfig: NextConfig = {
  // AVIF first: clearly lighter photos on phones, WebP for browsers without it.
  images: { formats: ["image/avif", "image/webp"] },
  // The browser tests (e2e/) run a second site in its own folder, beside the usual dev server.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
    // The saved dev cache kept serving old styles after site.css changed; always read the files.
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Addresses of earlier versions of the site, with or without a language.
  async redirects() {
    return [
      { source: "/buyers", destination: "/solutions", permanent: true },
      { source: "/:lang(en|fr|de|es|it|pt|nl|tr|ar|ja|ru|zh-Hant|zh-Hans|ko)/buyers", destination: "/:lang/solutions", permanent: true },
    ];
  },
  // Studio pages call /api/studio/* on this site, which is forwarded to olived-backend. The browser
  // only talks to this site, so the studio login cookie needs no cross-site setup.
  async rewrites() {
    return [{ source: "/api/studio/:path*", destination: `${apiUrl}/api/studio/:path*` }];
  },
  async headers() {
    return [
      {
        // The price box is made to be shown inside other websites: plain HTML without a script (app/embed).
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors *" }, ...everywhere],
      },
      {
        // Private pages: not kept by the browser or a proxy (the next person at this computer sees nothing with Back), nor listed by search engines.
        source: "/studio/:path((?!login|register|forgot).+)",
        headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // The films never change under the same name (content/films.ts): the browser keeps them, so a second visit loads nothing.
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      {
        source: "/((?!embed/).*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Frame-Options", value: "DENY" },
          // Other sites opened from here (or that open this site) cannot reach into its window.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          ...everywhere,
        ],
      },
    ];
  },
};

export default nextConfig;
