import type { Metadata } from "next";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import TryOnStudio from "@/components/TryOnStudio";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getProduct, LOOKS, OCCASIONS, PRODUCTS, topRated, TRENDING } from "@/lib/products";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, pageMetadata } from "@/lib/seo";
import { T } from "@/lib/i18n";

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
              <T k="home.heroNew" />
            </a>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              <T k="home.heroTitleBefore" />{" "}
              <em className="italic text-accent"><T k="home.heroTitleEm" /></em>{" "}
              <T k="home.heroTitleAfter" />
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink/65">
              <T k="home.heroSub" />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#studio"
                className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
              >
                <T k="home.heroCtaTry" />
              </a>
              <Link
                href="/shop"
                className="rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink active:scale-[0.98]"
              >
                <T k="home.heroCtaShop" />
              </Link>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-ink/65">
              <li><T k="home.heroTickAccount" /></li>
              <li><T k="home.heroTickApp" /></li>
              <li><T k="home.heroTickFree" /></li>
            </ul>
            <dl className="mt-6 grid max-w-md grid-cols-3 gap-4 border-t border-ink/10 pt-5">
              <div>
                <dt className="text-xs text-ink/65"><T k="home.statTimeLabel" /></dt>
                <dd className="mt-0.5 text-xl font-bold text-ink"><T k="home.statTimeValue" /></dd>
              </div>
              <div>
                <dt className="text-xs text-ink/65"><T k="home.statReturnsLabel" /></dt>
                <dd className="mt-0.5 text-xl font-bold text-ink"><T k="home.statReturnsValue" /></dd>
              </div>
              <div>
                <dt className="text-xs text-ink/65"><T k="home.statGarmentsLabel" /></dt>
                <dd className="mt-0.5 text-xl font-bold text-ink"><T k="home.statGarmentsValue" vars={{ count: PRODUCTS.length }} /></dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink/65">
              <T k="home.statFootnote" />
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
              <p className="text-xs font-bold text-ink"><T k="home.floatBadgeTitle" /></p>
              <p className="mt-0.5 text-[11px] text-ink/65"><T k="home.floatBadgeSub" /></p>
            </div>
            <div className="absolute -bottom-4 left-4 animate-float-slow rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-ink/10">
              <p className="text-xs font-semibold text-ink"><T k="home.floatLookTitle" /></p>
              <p className="mt-0.5 text-xs text-ink/65"><T k="home.floatLookSub" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* Studio */}
      <section id="studio" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><T k="home.studioTitle" /></h2>
            <p className="mt-1 text-ink/65"><T k="home.studioSub" /></p>
          </div>
          <p className="text-xs text-ink/65"><T k="home.studioPowered" /></p>
        </div>
        <TryOnStudio />
      </section>

      {/* Try your own garment */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-accent text-white">
          <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-100">
                <T k="home.ownEyebrow" />
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                <T k="home.ownTitle" />
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-white">
                <T k="home.ownBody" />
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#own-garment"
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-orange-100 active:scale-[0.98]"
                >
                  <T k="home.ownCta" />
                </a>
                <a
                  href="#studio"
                  className="rounded-full px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/50 transition hover:bg-white/10 active:scale-[0.98]"
                >
                  <T k="home.ownCtaStudio" />
                </a>
              </div>
            </div>
            <ol className="space-y-3">
              {(
                [
                  { n: "1", k: "home.ownStep1" },
                  { n: "2", k: "home.ownStep2" },
                  { n: "3", k: "home.ownStep3" },
                ] as const
              ).map((s) => (
                <li
                  key={s.n}
                  className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3.5 ring-1 ring-white/15"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-accent">
                    {s.n}
                  </span>
                  <span className="text-sm font-medium text-white"><T k={s.k} /></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><T k="home.howTitle" /></h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {(
              [
                { n: "01", title: "home.how1Title", body: "home.how1Body" },
                { n: "02", title: "home.how2Title", body: "home.how2Body" },
                { n: "03", title: "home.how3Title", body: "home.how3Body" },
              ] as const
            ).map((s) => (
              <div key={s.n} className="rounded-3xl bg-cream p-6 ring-1 ring-ink/10">
                <p className="text-sm font-bold text-accent">{s.n}</p>
                <h3 className="mt-2 font-semibold text-ink"><T k={s.title} /></h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65"><T k={s.body} /></p>
              </div>
            ))}
          </div>
          <p className="mt-6">
            <Link href="/about" className="text-sm font-semibold text-accent hover:underline">
              <T k="home.howMore" />
            </Link>
          </p>
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><T k="home.featuredTitle" /></h2>
            <p className="mt-1 text-ink/65"><T k="home.featuredSub" /></p>
          </div>
          <Link href="/shop" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            <T k="home.viewAll" />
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
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><T k="home.trendingTitle" /></h2>
            <p className="mt-1 text-ink/65"><T k="home.trendingSub" /></p>
          </div>
          <Link href="/shop" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            <T k="home.viewAll" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {trending.map(({ product, reviews }) => (
            <div key={product.id} className="flex flex-col">
              <span className="mb-2 inline-flex w-fit max-w-full items-center rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent ring-1 ring-accent/20">
                <T k="home.trendingBadge" vars={{ count: reviews }} />
              </span>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Shop by occasion */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><T k="home.occasionTitle" /></h2>
        <p className="mt-1 text-ink/65"><T k="home.occasionSub" /></p>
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
                <p className="mt-0.5 text-xs leading-relaxed text-ink/65">{o.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Style Finder teaser */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6" aria-labelledby="style-finder-teaser">
        <div className="rounded-[2rem] bg-white p-8 ring-1 ring-ink/10 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent"><T k="home.styleFinderEyebrow" /></p>
          <h2
            id="style-finder-teaser"
            className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            <T k="home.styleFinderTitle" />
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink/65">
            <T
              k="home.styleFinderBody"
              vars={{ looks: LOOKS.length, pieces: PRODUCTS.length }}
            />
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
            <T k="home.styleFinderCta" />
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
                <T k="home.lookbookEyebrow" />
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight"><T k="home.lookbookTitle" /></h2>
              <p className="mt-3 leading-relaxed text-white/70">
                <T k="home.lookbookBody" />
              </p>
              <Link
                href="/lookbook"
                className="mt-6 w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-orange-100"
              >
                <T k="home.lookbookCta" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
