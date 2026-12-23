import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "You are offline · Velvet & Thread",
  description:
    "Velvet & Thread offline shell: pages you already visited can reopen from cache, but AI try-on needs an internet connection and your photos are never cached.",
  path: "/offline",
  robots: { index: false, follow: false },
});

/**
 * Offline fallback served by public/sw.js for navigations that were never
 * cached. Copy is deliberately honest: only the static catalogue shell is
 * cached, product photos come from third-party hosts and are not stored,
 * and AI try-on cannot run offline.
 */
export default function OfflinePage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        Offline
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
        You&apos;re offline — this page isn&apos;t in the cached shell yet
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink/70">
        <p>
          Velvet &amp; Thread can be installed as an app, and pages you have
          already visited (like the shop catalogue) can reopen offline from a
          cached shell of static text and prices. Product photos are loaded
          from third-party hosts and are <strong>not</strong> stored, so they
          may be missing while you are offline.
        </p>
        <p>
          <strong>AI try-on needs an internet connection.</strong> It sends
          your photo to our server and the Clothsy AI API, so it cannot run
          offline and is never served from cache. Your uploaded photos and
          try-on results are never put in the service worker cache.
        </p>
        <p>
          Reconnect, then try again — or open a page you visited before:
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent"
        >
          Shop catalogue
        </Link>
        <Link
          href="/"
          className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
        >
          Try-On Studio
        </Link>
        <Link
          href="/my-tryons"
          className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
        >
          My Try-Ons (on this device)
        </Link>
      </div>
    </section>
  );
}
