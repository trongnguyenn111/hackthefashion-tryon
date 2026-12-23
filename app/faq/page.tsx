import type { Metadata } from "next";
import Link from "next/link";
import { LOOKS, PRODUCTS, getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

const TITLE = "FAQ — how the AI fitting room & demo store work · Velvet & Thread";
const DESCRIPTION =
  "Honest answers about Velvet & Thread: how the AI try-on works (demo mode until a real Clothsy key is set), what happens to your photo, SizeFit, and why nothing here can actually be bought or shipped.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/faq" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/faq" },
};

const aoDai = getProduct("ao-dai-vietnam");
const nonLa = getProduct("non-la-vietnam");
const heritageLook = LOOKS.find((l) => l.id === "vietnamese-heritage");

function priceLine(p: typeof aoDai): string {
  if (!p) return "";
  return p.compareAt ? `${formatPrice(p.price)} (was ${formatPrice(p.compareAt)})` : formatPrice(p.price);
}

interface Faq {
  id: string;
  q: string;
  /** Plain-text answer — rendered on the page AND used verbatim in the FAQPage JSON-LD. */
  a: string;
  link?: { href: string; label: string };
}

// Every answer describes what the app actually does today — see
// components/TryOnStudio.tsx, app/api/tryon/route.ts, components/SizeFit.tsx,
// components/CartDrawer.tsx, components/DeliveryEstimate.tsx and lib/products.ts.
const FAQS: Faq[] = [
  {
    id: "how-try-on-works",
    q: "How does the virtual try-on work?",
    a: "Upload one full-length, front-facing photo (JPEG or PNG, up to 4 MB) or pick a sample portrait, choose a garment from the shop or a lookbook outfit, tick the consent box and press Try on. With a Clothsy API key configured on the server, your photo and the garment go to the Clothsy AI try-on API and the page checks back every few seconds until the AI image is ready. Until a real Clothsy key is added, the fitting room runs in demo (mock) mode: you get a clearly labelled simulated preview — your photo with the garment image placed over it — not a real AI try-on. The badge in the header and the banner in the fitting room always show which mode is active.",
    link: { href: "/#studio", label: "Open the fitting room" },
  },
  {
    id: "photo-storage",
    q: "Is my photo saved?",
    a: "Your photo is only sent after you tick the consent box — the server rejects any try-on without it. This site never saves your original raw uploaded photo to a database or to disk, and never stores or shares it in history. Under My Try-Ons, your browser's localStorage on this device keeps up to 24 history entries (garment metadata, timestamp, active Clothsy result link while valid, and a compact derived preview thumbnail of the finished result — which shows the rendered look — so you can review or compare without an account). You can delete individual items or clear all history anytime. In demo mode, your photo goes to our server and straight back to your browser to draw the clearly labelled simulated preview; it is not sent to Clothsy. In live mode, your photo is uploaded to the Clothsy AI service only to generate your try-on and uploaded photos are deleted automatically; finished live AI result images are hosted by Clothsy for up to 24 hours (links may expire sooner) and loaded through this app's server (Next.js Image Optimizer) when viewed in your browser. Only use photos of adults who have agreed to the try-on.",
    link: { href: "/my-tryons", label: "Open My Try-Ons" },
  },
  {
    id: "own-garment",
    q: "Can I try on clothes I already own?",
    a: "Yes. In the fitting room on the homepage, step 2 has an \"Or try your own garment\" option: upload a photo of any garment (JPEG or PNG, up to 4 MB) — it doesn't have to be in our shop. Photograph it flat, in good light, for the best result.",
    link: { href: "/#own-garment", label: "Try your own garment" },
  },
  {
    id: "sizefit",
    q: "How does SizeFit recommend a size?",
    a: "On each product page, \"Find your fit\" asks only for your usual size and adjusts it by that piece's catalogue fit label: \"Runs slim — size up\" moves one size up, \"Runs roomy — size down\" moves one size down, and \"True to size\" or \"Relaxed fit\" keeps your usual size — always within that product's own size range. Confidence is always labelled \"Low — rough estimate\": the catalogue carries size labels only, with no sourced garment measurements (each product page says \"size data unavailable from source\"), and the fit label is not independently verified, so there is nothing honest to cross-check height and weight against — we don't ask for them. Where the catalogue links a verified original listing, the product page links it so you can check size options there. It's guidance, not a body scan or a guarantee; one-size items have no size to choose.",
  },
  {
    id: "can-i-buy",
    q: "Can I actually buy something here?",
    a: "No. Velvet & Thread is a demo store. The cart and checkout work so you can test the flow, but checkout only asks for a name and email — never a card — and returns a demo order number. No payment is taken and nothing is shipped. Prices in USD are checked against real retail pages (the product's own listing where one is linked on the product page, otherwise a market reference for the same kind of item) and converted where the page is in another currency — not invented numbers — but nothing here is actually for sale.",
  },
  {
    id: "delivery-returns",
    q: "What about delivery, returns and refunds?",
    a: "There are no real orders, so there is no real delivery, return, exchange or refund. The delivery estimate on product pages is an illustration only: it counts 3–5 business days from today's date (one extra day after 2 pm) and is labelled \"(Demo — no real shipping)\".",
  },
  {
    id: "non-la-ao-dai",
    q: "What are the Nón Lá and the Áo Dài?",
    a: `They are the two Vietnamese heritage pieces in our catalogue. The ${aoDai?.name ?? "Áo Dài"} is Vietnam's national dress — a long tunic with a mandarin collar and side slits, worn over flowing trousers (${aoDai?.fabric.toLowerCase() ?? ""}); ${priceLine(aoDai)} in our demo catalogue. The ${nonLa?.name ?? "Nón Lá"} is the conical hat, hand-woven from palm leaves over a bamboo frame; ${priceLine(nonLa)}, one size. They are styled together in the "${heritageLook?.name ?? "Sài Gòn Heritage"}" look in the lookbook.`,
    link: { href: "/lookbook#vietnamese-heritage", label: "See the heritage look" },
  },
  {
    id: "hackthefashion",
    q: "What is HackTheFashion, and why was this app built?",
    a: "Velvet & Thread was built by Trọng Nguyễn Web Studio for HackTheFashion Global'26, in the Try-On Commerce track. It uses the Clothsy AI try-on API for the virtual fitting room; the API key stays in server-side environment variables and is never sent to the browser.",
    link: { href: "/about", label: "Read our story" },
  },
  {
    id: "reviews",
    q: "Are the ratings and reviews real?",
    a: "Partly. The star rating and review count on a product page are real — taken from the actual retail listing (for example, the Nón Lá's 5.0★ from 34 ratings and the Áo Dài's 4.85★ from 34 ratings come from their Shopee listings, linked on the product pages). Products without a verified rating show no rating at all. The written review texts, the star-breakdown chart and the fit bars are illustrations built from that real rating — the review texts are labelled as samples on every product page. No real customer has bought anything from this demo store.",
  },
  {
    id: "style-finder-weather",
    q: "Does the Style Finder use a real weather forecast?",
    a: "No. In the Style Finder you choose Cold, Mild or Warm yourself — it is your weather pick, not a live forecast, and we don't look up the weather. Looks and pieces are matched from each garment's real category and fabric: Cold favours outerwear and knits, Mild leaves out insulated outerwear, and Warm leaves out outerwear and knits.",
    link: { href: "/style-finder", label: "Open the Style Finder" },
  },
  {
    id: "install-offline",
    q: "Can I install this as an app? Does it work offline?",
    a: "Yes — Velvet & Thread is installable (web app manifest + icons), and a service worker caches only the static catalogue shell: pages you already visited can reopen offline with their text and prices, though product photos come from third-party hosts, are not stored, and may be missing offline. AI try-on needs an internet connection — it calls our server and the Clothsy API, so it cannot run offline. Your uploaded photos and try-on results are never put in the service worker cache.",
  },
  {
    id: "product-photos",
    q: `Where do the ${PRODUCTS.length} product photos come from?`,
    a: "They are publicly available images — most come from retailers' image CDNs, a few from Unsplash, and the Áo Dài photo from Wikimedia Commons. A product's \"brand\" shows the source of its photo or our house label \"Velvet & Thread\". Nothing here is a real listing.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD).replace(/</g, "\\u003c") }}
      />
      <header className="animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Velvet &amp; Thread · FAQ</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink/65">
          Straight answers about the fitting room, your photos and this demo store — including what it
          doesn&apos;t do.
        </p>
      </header>

      <div className="mt-10 space-y-3">
        {FAQS.map((f) => (
          <details
            key={f.id}
            id={f.id}
            className="group scroll-mt-24 rounded-2xl bg-white ring-1 ring-ink/10 open:ring-accent/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-semibold text-ink hover:text-accent [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream text-lg leading-none text-ink/70 transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="px-5 pb-5">
              <p className="leading-relaxed text-ink/70">{f.a}</p>
              {f.link && (
                <Link href={f.link.href} className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
                  {f.link.label} →
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>

      <p className="mt-10 text-sm text-ink/55">
        Still curious?{" "}
        <Link href="/about" className="font-semibold text-accent hover:underline">
          Read how we built it
        </Link>{" "}
        or{" "}
        <Link href="/#studio" className="font-semibold text-accent hover:underline">
          try something on
        </Link>
        .
      </p>
    </div>
  );
}
