import type { Metadata } from "next";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import TryOnStudio from "@/components/TryOnStudio";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getProduct, LOOKS, OCCASIONS, PRODUCTS, topRated, TRENDING } from "@/lib/products";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

// Honest structured data (TryOn r10): the SearchAction points at the real
// shop search (app/shop/page.tsx reads ?q=); no ratings, reviews, prices
// or sales figures are claimed for the site itself.
const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  logo: `${SITE_URL}/icons/icon-512.png`,
};

export default function Home() {
  const featured = topRated(4);
  const trending = TRENDING.flatMap(({ id, reviews }) => {
    const product = getProduct(id);
    return product ? [{ product, reviews }] : [];
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(WEBSITE_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ORGANIZATION_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="animate-fade-up">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              HackTheFashion Global&apos;26 · Try-On Commerce
            </p>
            <a
              href="#own-garment"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent ring-1 ring-accent/25 transition hover:bg-accent/15"
            >
              ✦ New — try on clothes you already own →
            </a>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              See it on <em className="italic text-accent">you</em> before you buy it.
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink/65">
              Upload your photo, pick any garment, and our AI fitting room shows you wearing it in
              seconds. Buy with confidence — and stop sending clothes back.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#studio"
                className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
              >
                Try it on now — free
              </a>
              <Link
                href="/shop"
                className="rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink active:scale-[0.98]"
              >
                Browse the shop
              </Link>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-ink/60">
              <li>✓ No account needed</li>
              <li>✓ No app to install</li>
              <li>✓ Free to try</li>
            </ul>
            <dl className="mt-6 grid max-w-md grid-cols-3 gap-4 border-t border-ink/10 pt-5">
              <div>
                <dt className="text-xs text-ink/50">Try-on time</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">~30 sec</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/50">Size returns cut by</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">up to 8%*</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/50">Garments</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">{PRODUCTS.length} styles</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink/45">
              *Zalando reported avoiding ~8% of size-related returns in 2025 with better fit
              guidance; our fit guidance and size recommender aim to get the size right first
              time.
            </p>
          </div>
          <div className="relative animate-fade-up" style={{ animationDelay: "120ms" }}>
            <div className="group overflow-hidden rounded-[2rem] ring-1 ring-ink/10">
              <SafeImage
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
                alt="A shopper carrying fashion shopping bags"
                width={1200}
                height={900}
                sizes="(max-width: 1024px) 100vw, 576px"
                className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                priority
              />
            </div>
            <div className="absolute -top-3 right-4 animate-float rounded-2xl bg-white px-4 py-2.5 shadow-lg ring-1 ring-ink/10">
              <p className="text-xs font-bold text-ink">AI try-on · ~30 sec</p>
              <p className="mt-0.5 text-[11px] text-ink/50">Realistic fit preview</p>
            </div>
            <div className="absolute -bottom-4 left-4 animate-float-slow rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-ink/10">
              <p className="text-xs font-semibold text-ink">Styled look — try each piece on yourself below.</p>
              <p className="mt-0.5 text-xs text-ink/50">Every product page has its own fitting room</p>
            </div>
          </div>
        </div>
      </section>

      {/* Studio */}
      <section id="studio" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">The fitting room</h2>
            <p className="mt-1 text-ink/60">Three steps. No account, no app install, no card.</p>
          </div>
          <p className="text-xs text-ink/50">Powered by the Clothsy AI try-on API</p>
        </div>
        <TryOnStudio />
      </section>

      {/* Try your own garment */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-accent text-white">
          <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-200">
                Not in our shop? No problem
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Try on anything you already own.
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-white/85">
                Snap a photo of a jacket, a dress, a vintage find — upload it in the fitting room and
                see it on you in seconds. The shop is a starting point, not a limit.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#own-garment"
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-orange-100 active:scale-[0.98]"
                >
                  Try your own garment →
                </a>
                <a
                  href="#studio"
                  className="rounded-full px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/50 transition hover:bg-white/10 active:scale-[0.98]"
                >
                  Open the fitting room
                </a>
              </div>
            </div>
            <ol className="space-y-3">
              {[
                { n: "1", text: "Photograph the garment flat, in good light" },
                { n: "2", text: "Upload it in step 2 of the fitting room" },
                { n: "3", text: "See it on you — then decide" },
              ].map((s) => (
                <li
                  key={s.n}
                  className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3.5 ring-1 ring-white/15"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-accent">
                    {s.n}
                  </span>
                  <span className="text-sm font-medium text-white">{s.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">How it works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              {
                n: "01",
                title: "Upload your photo",
                body: "One full-length, front-facing photo. It goes straight to the try-on service — we never store it.",
              },
              {
                n: "02",
                title: "Pick a garment",
                body: "Anything in the shop, or upload a photo of a piece you already own. The AI reads the cut, fabric and fit.",
              },
              {
                n: "03",
                title: "See it on you",
                body: "A realistic image of you wearing it, in about 30 seconds — with a size recommendation so it fits first time.",
              },
            ].map((s) => (
              <div key={s.n} className="rounded-3xl bg-cream p-6 ring-1 ring-ink/10">
                <p className="text-sm font-bold text-accent">{s.n}</p>
                <h3 className="mt-2 font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6">
            <Link href="/about" className="text-sm font-semibold text-accent hover:underline">
              Learn more about how we built it →
            </Link>
          </p>
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Featured styles</h2>
            <p className="mt-1 text-ink/60">Top-rated by shoppers. Every product page has its own fitting room.</p>
          </div>
          <Link href="/shop" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trending now */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Trending now</h2>
            <p className="mt-1 text-ink/60">The pieces TikTok can&apos;t stop wearing this week.</p>
          </div>
          <Link href="/shop" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {trending.map(({ product, reviews }) => (
            <div key={product.id} className="flex flex-col">
              <span className="mb-2 inline-flex w-fit max-w-full items-center rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent ring-1 ring-accent/20">
                Trending on TikTok · {reviews} reviews
              </span>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Shop by occasion */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Shop by occasion</h2>
        <p className="mt-1 text-ink/60">Not sure where to start? Pick the moment — we&apos;ll pick the pieces.</p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {OCCASIONS.map((o) => (
            <Link
              key={o.id}
              href={`/shop?occasion=${encodeURIComponent(o.id)}`}
              className="group overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 transition hover:shadow-[0_20px_50px_-25px_rgba(28,25,23,0.4)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={o.image}
                  alt={o.label}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="font-semibold text-ink group-hover:text-accent">{o.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/55">{o.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Style Finder teaser */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6" aria-labelledby="style-finder-teaser">
        <div className="rounded-[2rem] bg-white p-8 ring-1 ring-ink/10 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">New · Style Finder</p>
          <h2
            id="style-finder-teaser"
            className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            What should I wear?
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink/65">
            Pick an occasion and the weather you&apos;re dressing for — Cold, Mild or Warm, your pick, not a
            forecast. We match {LOOKS.length} styled looks and {PRODUCTS.length} pieces by their real category
            and fabric, ready to try on.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <Link
                key={o.id}
                href={`/style-finder?occasion=${encodeURIComponent(o.id)}`}
                className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/15 transition hover:ring-accent"
              >
                {o.label}
              </Link>
            ))}
          </div>
          <Link
            href="/style-finder"
            className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
          >
            Open the Style Finder →
          </Link>
        </div>
      </section>

      <RecentlyViewed />

      {/* Lookbook teaser */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="group overflow-hidden rounded-[2rem] bg-ink text-white">
          <div className="grid gap-0 lg:grid-cols-2">
            <div className="relative min-h-[280px] overflow-hidden">
              <SafeImage
                src={LOOKS[0].image}
                alt={LOOKS[0].name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
                Shoppable lookbook
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">Outfits, not just items.</h2>
              <p className="mt-3 leading-relaxed text-white/70">
                Every look is a complete outfit you can try on piece by piece — then buy the whole
                thing in one tap. Styled by our (human) team, fitted by AI.
              </p>
              <Link
                href="/lookbook"
                className="mt-6 w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-orange-100"
              >
                Explore the lookbook →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
