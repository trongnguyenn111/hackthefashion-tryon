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
