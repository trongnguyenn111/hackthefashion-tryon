import type { NextConfig } from "next";
import { OPTIMIZABLE_IMAGE_HOSTS } from "./lib/imageHosts";

const isDev = process.env.NODE_ENV === "development";

// Security headers (TryOn r15). Pages are statically prerendered (PWA
// offline shell + cacheComponents), so a nonce CSP would force dynamic
// rendering of every route; script/style therefore keep 'unsafe-inline'
// for Next's inline runtime/theme script and React style attributes.
// Everything else is locked down: no framing, no plugins, no cross-origin
// connect/form targets, images only over https (catalogue + Clothsy
// results) or data:/blob: (uploads, canvas composites, thumbnails).
// Dev adds 'unsafe-eval' + ws: for React debugging/HMR (Next CSP guide).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "media-src 'self' data: blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains",
        },
      ]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Exact https hosts only (no wildcards), shared with SafeImage via
    // lib/imageHosts.ts so config and component cannot drift. Catalogue
    // hosts are included (TryOn r8) so real product photos get responsive
    // srcset/WebP instead of full-size originals.
    remotePatterns: OPTIMIZABLE_IMAGE_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
    // TryOn r14 (measured): the widest slot is the 576px hero / 50vw
    // product photo inside a 1152px container, so even a 2x display
    // needs <= ~1300px. The default 1920/2048/3840 candidates only
    // bloated every srcset (and could be picked on very wide screens
    // for 50vw slots); cap the ladder at 1600.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    // WebP stays the only optimizer format: at q75 the hero measured
    // 21,850B WebP vs 31,787B AVIF (828w, sharp) with ~20x slower AVIF
    // encode, so AVIF would cost bytes and CPU here, not save them.
    formats: ["image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // API answers carry personal data (mock photo echo, live result
        // link): never cached, and no document capabilities at all.
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "Content-Security-Policy", value: "default-src 'none'; sandbox" },
        ],
      },
      {
        // The service worker must never be served stale: browsers check it
        // for updates, and a cached copy would freeze the offline shell.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
