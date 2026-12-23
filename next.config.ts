import type { NextConfig } from "next";
import { OPTIMIZABLE_IMAGE_HOSTS } from "./lib/imageHosts";

const nextConfig: NextConfig = {
  /* config options here */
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
