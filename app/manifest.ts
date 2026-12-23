import type { MetadataRoute } from "next";

/**
 * PWA manifest (served at /manifest.webmanifest).
 *
 * Honest scope: installing Velvet & Thread caches only the static app /
 * catalogue shell for offline browsing. AI try-on still needs an internet
 * connection — it calls the server-side /api/tryon route and the Clothsy
 * API — and user photos / try-on results are never put in the service
 * worker cache (see public/sw.js).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Velvet & Thread — AI Virtual Fitting Room",
    short_name: "Velvet & Thread",
    description:
      "Browse the catalogue offline from the cached shell. AI try-on needs an internet connection; your photos are never cached by the service worker.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "en",
    background_color: "#faf7f2",
    theme_color: "#1c1917",
    categories: ["shopping", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Shop the catalogue",
        short_name: "Shop",
        description: "Browse the catalogue (cached shell works offline)",
        url: "/shop",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "My Try-Ons",
        short_name: "My Try-Ons",
        description: "Your on-device try-on history",
        url: "/my-tryons",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
