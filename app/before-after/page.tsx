import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, getProduct } from "@/lib/products";
import { resolveProductSource } from "@/lib/productSource";

/**
 * Checkpoint Before / After (TryOn r9): presentation page contrasting the
 * 6 Dec 2026 baseline (commit 5b91928, tree inspected for this page) with
 * the Checkpoint-week build, so a judge can see exactly what changed —
 * and what honestly did not.
 *
 * Honesty rules for this page:
 * - The baseline was already a working storefront, not a blank prototype;
 *   the "Before" column credits what it already had.
 * - Baseline facts come from the 5b91928 tree (9 page routes; no
 *   /my-tryons, /outfit-builder, /demo or /offline; no manifest/service
 *   worker; generic size charts in SizeFit; wishlist ids silently
 *   filtered). Current counts are derived from the live catalogue below,
 *   so they cannot drift from the data.
 * - No performance, sales or user numbers are claimed anywhere here:
 *   none were measured for this comparison.
 */

export const metadata: Metadata = {
  title: "Checkpoint Before / After — Velvet & Thread",
  description:
    "What changed in Velvet & Thread during HackTheFashion Checkpoint week: the 6 Dec 2026 baseline (commit 5b91928) versus the current build — My Try-Ons history, guided SIMULATED demo, verified source links, outfit builder, honest size labels, shareable wishlist, offline shell and judge checklist, with links to try each one.",
  openGraph: {
    title: "Checkpoint Before / After — Velvet & Thread",
    description:
      "An honest before/after for HackTheFashion judges: what the 6 Dec baseline already had, what Checkpoint week added, and what deliberately did not change.",
  },
};

type Row = {
  title: string;
  badge: string;
  before: string;
  after: string;
  href: string;
  linkLabel: string;
};

export default function BeforeAfterPage() {
  const verified = PRODUCTS.filter((p) => resolveProductSource(p.id).originalListingUrl);
  const heritage = getProduct("ao-dai-vietnam");

  const rows: Row[] = [
    {
      title: "A try-on result you can come back to",
      badge: "New page",
      before:
        "The result lived in the Studio session. There was no history page, so closing the tab meant losing the preview — and no way to compare two results.",
      after:
        "My Try-Ons keeps up to 24 results on this device (browser localStorage, no account): enlarge, download, delete or clear all, and compare any two side by side or with a slider. Original uploaded photos are never stored — only a compact derived thumbnail of the finished result.",
      href: "/my-tryons",
      linkLabel: "Open My Try-Ons",
    },
    {
      title: "A safe first click for judges",
      badge: "SIMULATED — NOT AI",
      before:
        "Sample portraits existed, but a first-time visitor still had to assemble a try-on by hand and guess which mode (live AI vs demo) they were looking at.",
      after:
        "One tap runs a guided demo — sample portrait + a real catalogue piece — to a clearly labelled SIMULATED result, composited in the browser: no upload, no API call, no Clothsy credit, in live mode too. A judge checklist then walks the whole flow in order.",
      href: "/demo",
      linkLabel: "Open the judge checklist",
    },
    {
      title: "Verify the price at its source",
      badge: "Verified link or none",
      before:
        "A few product pages linked to their real listing, but a try-on result itself carried no source row — nothing tied the preview back to a shop, and nothing said so when no listing was known.",
      after: `Every result (Studio, history, lightbox, compare) resolves its garment from the real catalogue and shows “View original listing” only where a verified listing URL exists — ${verified.length} of ${PRODUCTS.length} pieces today. The rest say “Source unavailable”; a link is never guessed. Results are labelled “AI / Simulated visualization — not a fit or size recommendation”.`,
      href: heritage ? `/product/${heritage.id}` : "/shop",
      linkLabel: heritage ? `See it on ${heritage.name}` : "Open the Shop",
    },
    {
      title: "Sharing that survives link expiry",
      badge: "On-device PNG card",
      before:
        "Sharing existed only from the Studio result, and a shared wishlist link silently dropped any piece that had left the catalogue — the recipient never knew something was missing.",
      after:
        "A Share card (PNG) is drawn on-device from the saved result thumbnail — never the original photo, never fetching the live result URL — so it still works after the 24-hour AI link expires, with an honest AI-GENERATED / SIMULATED — NOT AI badge. Wishlist links encode product ids only, and removed pieces stay visible as Unavailable cards.",
      href: heritage
        ? `/wishlist?ids=${encodeURIComponent(heritage.id)},removed-piece-demo`
        : "/wishlist",
      linkLabel: "Open a shared wishlist",
    },
    {
      title: "Build your own outfit",
      badge: "SIMULATED board — NOT AI",
      before:
        "The lookbook offered curated outfits, but shoppers could not pair pieces themselves or save a combination.",
      after:
        "Outfit Builder pairs one real catalogue Top with one real catalogue Bottom and saves a SIMULATED OUTFIT — NOT AI board to My Try-Ons: both catalogue photos, the real summed price, and the same verified-link-or-unavailable rule per piece. Nobody is shown wearing it, and no AI credit is spent.",
      href: "/outfit-builder",
      linkLabel: "Open Outfit Builder",
    },
    {
      title: "Size guidance that admits its limits",
      badge: "Honest estimate",
      before:
        "SizeFit showed generic chest/foot measurement charts and could call a recommendation a “Good match” from height and weight — precision the catalogue data could not back up.",
      after:
        "Guidance is always labelled “Low — rough estimate” with its reason, the generic charts and height/weight inputs are gone, and because no catalogue piece carries a sourced size chart yet, product pages say “size data unavailable from source” instead of inventing measurements.",
      href: heritage ? `/product/${heritage.id}` : "/shop",
      linkLabel: "Read it on a product page",
    },
    {
      title: "Installable, with an honest offline shell",
      badge: "Offline shell only",
      before:
        "No web app manifest and no service worker: nothing to install, and no offline behaviour at all.",
      after:
        "The app is installable and pages you already visited reopen offline with text and prices. The limits are stated, not hidden: AI try-on needs an internet connection, unvisited pages get an honest offline fallback, and your photos/results are never put in the service-worker cache.",
      href: "/offline",
      linkLabel: "See the offline page",
    },
    {
      title: "Faster catalogue photos, calmer motion",
      badge: "No savings number claimed",
      before:
        "Catalogue photos were lazy-loaded but served as full-size originals — their hosts were not in the image optimizer allowlist, so responsive sizes did nothing for them.",
      after:
        "Catalogue hosts are allowlisted exactly (no wildcards) so photos get responsive sizes, an optimizer failure falls back to the same photo unoptimized instead of a stock substitute, and reduced-motion/focus-visible floors were added. Byte savings were not measured in our environment, so none are claimed here.",
      href: "/shop",
      linkLabel: "Browse the Shop",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          Velvet &amp; Thread · HackTheFashion Checkpoint
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Before / After: Checkpoint week
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/65">
          The baseline is the build at commit{" "}
          <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-sm text-ink ring-1 ring-ink/10">
            5b91928
          </code>{" "}
          (6 Dec 2026). Honestly: it was already a working storefront — Try-On Studio with sample
          portraits and labelled simulated previews, Shop, Lookbook, Style Finder, Compare,
          Wishlist, About and FAQ over the same {PRODUCTS.length}-piece catalogue. Checkpoint week
          did not rebuild it; it added the result lifecycle, the trust labels and the judge-ready
          paths below. Every “After” links to the live feature.
        </p>
      </header>

      {/* At a glance — baseline counts from the 5b91928 tree, current
          catalogue counts derived from live data above. */}
      <section aria-label="At a glance" className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Page routes</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">9 → 14</p>
          <p className="mt-1 text-sm leading-relaxed text-ink/60">
            Four new feature pages (My Try-Ons, Outfit Builder, Judge checklist, Offline) plus this
            progress page.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Catalogue</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">
            {PRODUCTS.length} → {PRODUCTS.length}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink/60">
            Same pieces, same prices. No synthetic products were added to make the week look bigger.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Verified listing links
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">
            {verified.length} of {PRODUCTS.length}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink/60">
            Counted from the catalogue on this page. The other {PRODUCTS.length - verified.length}{" "}
            say “Source unavailable” — never a guessed link.
          </p>
        </div>
      </section>

      {/* Comparison rows */}
      <div className="mt-10 space-y-6">
        {rows.map((row) => (
          <section key={row.title} className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                {row.title}
              </h2>
              <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent ring-1 ring-ink/10">
                {row.badge}
              </span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-5 ring-1 ring-ink/10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink/45">
                  Before · 6 Dec
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{row.before}</p>
              </div>
              <div className="rounded-2xl bg-white p-5 ring-2 ring-accent/60">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                  After · Checkpoint
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{row.after}</p>
              </div>
            </div>
            <Link
              href={row.href}
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
            >
              {row.linkLabel} →
            </Link>
          </section>
        ))}
      </div>

      {/* What did not change */}
      <section className="mt-10 rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          What deliberately did not change
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
          Same catalogue, same pipeline, same limits
        </h2>
        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-ink/70 sm:text-base">
          <li>
            <strong className="text-ink">Catalogue truth:</strong> the {PRODUCTS.length} pieces,
            prices and photos are the baseline catalogue — Checkpoint week changed how results
            reference them, not the data itself.
          </li>
          <li>
            <strong className="text-ink">AI only when live:</strong> real AI results still require a
            server-side Clothsy key, your consent tick and a network connection. Everything else is
            labelled SIMULATED — NOT AI, before and after.
          </li>
          <li>
            <strong className="text-ink">Checkout is still a demo:</strong> no card is asked for, no
            payment is taken, nothing ships.
          </li>
          <li>
            <strong className="text-ink">Not re-measured this week:</strong> live Clothsy try-ons
            were intentionally not re-run during Checkpoint verification (to preserve credits), and
            install/offline behaviour was verified by build and logic checks rather than on a
            physical phone — so this page claims neither.
          </li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/demo"
            className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
          >
            Walk the judge checklist
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
          >
            Open the Try-On Studio
          </Link>
        </div>
      </section>
    </div>
  );
}
