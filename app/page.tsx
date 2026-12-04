import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import TryOnStudio from "@/components/TryOnStudio";
import ProductCard from "@/components/ProductCard";
import { LOOKS, PRODUCTS } from "@/lib/products";

export default function Home() {
  const featured = PRODUCTS.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              HackTheFashion Global&apos;26 · Try-On Commerce
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              See it on <em className="font-serif italic text-accent">you</em> before you buy it.
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink/65">
              Upload your photo, pick any garment, and our AI fitting room shows you wearing it in
              seconds. Buy with confidence — and stop sending clothes back.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#studio"
                className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent"
              >
                Try it on now — free
              </a>
              <Link
                href="/shop"
                className="rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink"
              >
                Browse the shop
              </Link>
            </div>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-ink/10 pt-5">
              <div>
                <dt className="text-xs text-ink/50">Try-on time</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">~30 sec</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/50">Returns cut by</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">up to 40%*</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/50">Garments</dt>
                <dd className="mt-0.5 text-xl font-bold text-ink">{PRODUCTS.length} styles</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink/45">
              *Industry estimates for virtual try-on; our fit guidance and size recommender aim to get
              the size right first time.
            </p>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] ring-1 ring-ink/10">
              <SafeImage
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
                alt="A shopper carrying fashion shopping bags"
                width={1200}
                height={900}
                sizes="(max-width: 1024px) 100vw, 576px"
                className="aspect-[4/3] w-full object-cover"
                priority
              />
            </div>
            <div className="absolute -bottom-4 left-4 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-ink/10">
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
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">The fitting room</h2>
            <p className="mt-1 text-ink/60">Three steps. No account, no app install, no card.</p>
          </div>
          <p className="text-xs text-ink/50">Powered by the Clothsy AI try-on API</p>
        </div>
        <TryOnStudio />
      </section>

      {/* How it works */}
      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">How it works</h2>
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
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Featured styles</h2>
            <p className="mt-1 text-ink/60">Every product page has its own fitting room.</p>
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

      {/* Lookbook teaser */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-ink text-white">
          <div className="grid gap-0 lg:grid-cols-2">
            <div className="relative min-h-[280px]">
              <SafeImage
                src={LOOKS[0].image}
                alt={LOOKS[0].name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
                Shoppable lookbook
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Outfits, not just items.</h2>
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
