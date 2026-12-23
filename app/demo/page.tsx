import type { Metadata } from "next";
import Link from "next/link";
import DemoChecklist, { type DemoStep } from "@/components/DemoChecklist";
import { PRODUCTS, getProduct } from "@/lib/products";
import { resolveProductSource } from "@/lib/productSource";
import { formatPrice } from "@/lib/formatPrice";

/**
 * Judge demo checklist (TryOn r8): one page that walks a HackTheFashion
 * judge through the whole Checkpoint flow in order, with the honest label
 * for each step stated up front — SIMULATED where nothing is AI, AI only
 * where a live Clothsy key + consent + network actually produce it.
 *
 * Every count, name, price and link below is derived from the real
 * catalogue at build time, so the checklist cannot drift from the data:
 * a piece only gets an "Original listing" link when its catalogue entry
 * carries a verified https `shopUrl` (via resolveProductSource).
 */

export const metadata: Metadata = {
  title: "Judge Demo Checklist — Velvet & Thread",
  description:
    "A step-by-step demo of Velvet & Thread for HackTheFashion judges: one-tap SIMULATED guided demo, real catalogue with verified source links, simulated outfit board, honest size guidance, shareable wishlist and offline shell — with AI vs simulated labelled honestly at every step.",
  openGraph: {
    title: "Judge Demo Checklist — Velvet & Thread",
    description:
      "Walk the whole fitting-room flow in order, with SIMULATED vs AI labelled honestly and every catalogue claim linked to its real source where one is verified.",
  },
};

export default function DemoPage() {
  const verified = PRODUCTS.filter((p) => resolveProductSource(p.id).originalListingUrl);
  const guided = getProduct("lomon-sherpa-fleece-vest");
  const heritage = getProduct("ao-dai-vietnam");
  const heritageSource = heritage ? resolveProductSource(heritage.id) : null;
  const noSource = PRODUCTS.find((p) => !resolveProductSource(p.id).originalListingUrl);

  const steps: DemoStep[] = [
    {
      id: "guided-demo",
      badge: "SIMULATED — NOT AI",
      title: "One-tap guided demo (30 seconds, no upload)",
      doThis: guided
        ? `On the home Studio, press “Run guided demo (SIMULATED)”. It pairs a stock sample portrait with the real catalogue piece ${guided.name} (${formatPrice(guided.price)}).`
        : "On the home Studio, press “Run guided demo (SIMULATED)”.",
      expect:
        "A result composited entirely in your browser, labelled SIMULATED — NOT AI. No photo is uploaded, /api/tryon is not called and no Clothsy credit is spent — in live mode too. This is the safe first click.",
      href: "/",
      linkLabel: "Open the Studio",
    },
    {
      id: "live-vs-demo",
      badge: "AI only when live",
      title: "Check which mode you are actually in",
      doThis:
        "Look at the badge in the header (Live API vs Demo mode) and the banner in the Studio before judging any result.",
      expect:
        "Live AI results happen only when a Clothsy API key is configured on the server, you tick the consent box, and you are online. Without a key, try-ons return clearly labelled simulated previews — the app never passes a simulation off as AI, and results carry “AI visualization / Simulated visualization — not a fit or size recommendation”.",
      href: "/faq",
      linkLabel: "Read the FAQ",
    },
    {
      id: "catalogue",
      badge: "Real catalogue",
      title: `Browse the ${PRODUCTS.length}-piece catalogue`,
      doThis:
        "Open the Shop, filter by category or search, and scroll — photos load lazily at responsive sizes as they approach the viewport.",
      expect: `${PRODUCTS.length} real catalogue pieces with prices checked against real retail pages. Ratings appear only where verified against a listing; pieces without a verified rating show none. Checkout is a demo: no card is asked for, no payment is taken, nothing ships.`,
      href: "/shop",
      linkLabel: "Open the Shop",
    },
    {
      id: "source-links",
      badge: "Verified link or none",
      title: "Verify a price at its original listing",
      doThis: heritage
        ? `Open the ${heritage.name} (${formatPrice(heritage.price)}) product page and follow its original-listing link. Then compare a piece with no verified listing${noSource ? `, e.g. ${noSource.name}` : ""}.`
        : "Open a product page and look for its original-listing link.",
      expect: `Only ${verified.length} of ${PRODUCTS.length} pieces carry a verified original-listing URL, and only those get the link. The rest say “Source unavailable” / “Original listing unavailable” — a listing URL is never guessed, and the internal product page is never passed off as the original listing.`,
      href: heritage ? `/product/${heritage.id}` : "/shop",
      linkLabel: heritage ? `Open ${heritage.name}` : "Open the Shop",
      externalHref: heritageSource?.originalListingUrl ?? undefined,
      externalLabel: "Original listing",
    },
    {
      id: "outfit-builder",
      badge: "SIMULATED board — NOT AI",
      title: "Build an outfit board from real pieces",
      doThis:
        "In the Outfit Builder, pick one real catalogue Top and one real catalogue Bottom, then save the pair.",
      expect:
        "A SIMULATED OUTFIT — NOT AI board: the two catalogue photos side by side (nobody is shown wearing them), the real total price summed from both catalogue prices, and a per-piece shop row with the same verified-link-or-unavailable rule. No upload, no AI call, no credit.",
      href: "/outfit-builder",
      linkLabel: "Open Outfit Builder",
    },
    {
      id: "size-guidance",
      badge: "Honest estimate",
      title: "Check the size guidance labels",
      doThis: heritage
        ? `On the ${heritage.name} page, read the SizeFit guidance and the garment-measurements line.`
        : "On any product page, read the SizeFit guidance and the garment-measurements line.",
      expect:
        "Guidance is always labelled “Low — rough estimate” with its reason (your usual size adjusted by the catalogue fit label). Garment measurements appear only from a sourced size chart; no catalogue piece carries one yet, so pages say “size data unavailable from source” instead of showing a generic chart.",
      href: heritage ? `/product/${heritage.id}` : "/shop",
      linkLabel: "Open a product page",
    },
    {
      id: "wishlist-share",
      badge: "Ids only — no personal data",
      title: "Open a shared wishlist link",
      doThis: heritage
        ? `Open this pre-made share link: it encodes only product ids (${heritage.id} plus one id that has left the catalogue).`
        : "Share a wishlist from the Wishlist page and open the link.",
      expect:
        "The shared list restores with “Save all to my wishlist”, a View-in-shop link per piece, and the removed id kept visible as an Unavailable card — never silently dropped and never given an invented name, price or link. Share links contain product ids only: no name, email, sizes, quantities or photos.",
      href: heritage
        ? `/wishlist?ids=${encodeURIComponent(heritage.id)},removed-piece-demo`
        : "/wishlist",
      linkLabel: "Open the shared wishlist",
    },
    {
      id: "offline-privacy",
      badge: "Offline shell only",
      title: "Install / offline limits and photo privacy",
      doThis:
        "Read the offline page (and, on a phone, try Add to Home Screen / Install if your browser offers it), then the privacy section of the FAQ.",
      expect:
        "Only the static catalogue shell is cached for offline browsing; AI try-on needs an internet connection, and your photos/results are never put in the service-worker cache. Original uploads are processed only with consent and never saved to our server; derived result thumbnails stay in your browser and can be cleared in My Try-Ons.",
      href: "/offline",
      linkLabel: "See the offline page",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          Velvet &amp; Thread · HackTheFashion demo
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Judge demo checklist
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/65">
          The whole Checkpoint flow in order — about three minutes, no account, no photo of your
          own required. Each step states up front whether it is{" "}
          <strong className="text-ink">SIMULATED</strong>, real catalogue data, or{" "}
          <strong className="text-ink">AI</strong> (only with a live Clothsy key, your consent and
          a network connection). Tick steps off as you go; ticks stay in this browser.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/60">
          Catalogue at a glance, counted from the live data on this page: {PRODUCTS.length} pieces,{" "}
          {verified.length} with a verified original-listing link, {PRODUCTS.length - verified.length}{" "}
          honestly shown as source unavailable. Background:{" "}
          <Link
            href="/before-after"
            className="font-semibold text-accent underline-offset-2 hover:underline"
          >
            Checkpoint Before / After
          </Link>{" "}
          ·{" "}
          <Link href="/about" className="font-semibold text-accent underline-offset-2 hover:underline">
            About
          </Link>{" "}
          ·{" "}
          <Link href="/faq" className="font-semibold text-accent underline-offset-2 hover:underline">
            FAQ
          </Link>{" "}
          ·{" "}
          <Link href="/lookbook" className="font-semibold text-accent underline-offset-2 hover:underline">
            Lookbook
          </Link>
          .
        </p>
      </header>

      <div className="mt-10">
        <DemoChecklist steps={steps} />
      </div>
    </div>
  );
}
