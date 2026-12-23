/*
 * Velvet & Thread service worker — offline catalogue shell ONLY.
 *
 * What is cached:
 *   - Same-origin static shell assets (/_next/static/*, icons, manifest).
 *   - Same-origin page HTML you have already visited (network-first), so
 *     the catalogue text/prices can reopen offline, plus /offline as the
 *     fallback for pages never visited.
 *
 * What is NEVER cached (privacy + honesty):
 *   - /api/* — AI try-on needs the network; it is never served from cache
 *     and never stored. Offline, try-on simply cannot run.
 *   - Non-GET requests (photo uploads included).
 *   - Cross-origin requests — catalogue photos (Unsplash/Pexels) and live
 *     Clothsy result images are not stored, so offline pages may show
 *     missing product photos. We do not pretend otherwise.
 *   - /_next/image — the image optimizer can proxy live try-on results,
 *     so it is excluded entirely. User photos/results never enter Cache
 *     Storage. (My Try-Ons thumbnails live in localStorage, untouched
 *     by this worker.)
 *
 * Bump CACHE_VERSION whenever this file's caching behaviour changes;
 * old caches are deleted on activate.
 */
const CACHE_VERSION = "vt-shell-v1";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;

const PRECACHE_URLS = [
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== PAGES_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Requests this worker must not touch at all. */
function isExcluded(url, request) {
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith("/api/")) return true;
  if (url.pathname.startsWith("/_next/image")) return true;
  if (url.pathname === "/sw.js") return true;
  return false;
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/favicon.ico"
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

/** Network-first for pages: fresh when online, cached shell when offline. */
async function networkFirstPage(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const offline = await caches.match("/offline");
    if (offline) return offline;
    return new Response(
      "You are offline and this page has not been cached yet. AI try-on needs an internet connection.",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (isExcluded(url, event.request)) return; // straight to network, never cached

  if (event.request.mode === "navigate") {
    event.respondWith(networkFirstPage(event.request));
    return;
  }
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(event.request));
  }
  // Anything else same-origin (RSC payloads etc.): network only, uncached,
  // so stale data is never presented as fresh.
});
