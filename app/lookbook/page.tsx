"use client";

import { useMemo, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { LOOKS, OCCASIONS, getProduct, lookOccasions, lookTotal, type Occasion } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";
import { AddWholeLookButton } from "@/components/CartButtons";
import TryOnStudio from "@/components/TryOnStudio";

const OCCASION_LOOK_COUNTS: Record<Occasion, number> = (() => {
  const counts: Record<Occasion, number> = {
    Party: 0,
    Work: 0,
    Weekend: 0,
    "Cozy Winter": 0,
    "Date Night": 0,
  };
  for (const look of LOOKS) {
    for (const occ of lookOccasions(look)) {
      counts[occ] += 1;
    }
  }
  return counts;
})();

export default function LookbookPage() {
  const [tryLookId, setTryLookId] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<"All" | Occasion>("All");
  const studioRef = useRef<HTMLDivElement>(null);

  const filteredLooks = useMemo(
    () => (occasion === "All" ? LOOKS : LOOKS.filter((l) => lookOccasions(l).includes(occasion))),
    [occasion],
  );

  const tryLook = LOOKS.find((l) => l.id === tryLookId) ?? null;
  const tryLookProducts = tryLook
    ? tryLook.productIds.map((id) => getProduct(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
    : [];

  function startLookTryOn(lookId: string) {
    setTryLookId(lookId);
    // Scroll to the studio after it renders.
    requestAnimationFrame(() => {
      setTimeout(() => studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Shoppable lookbook</h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Complete outfits, styled and ready to try on. Open a look, try each piece on yourself with
        the AI fitting room, and shop the whole outfit in one go.
      </p>

      {/* Occasion filter */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter looks by occasion">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/50">Occasion:</span>
        <button
          type="button"
          aria-pressed={occasion === "All"}
          onClick={() => setOccasion("All")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            occasion === "All" ? "bg-accent text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-accent"
          }`}
        >
          All occasions
        </button>
        {OCCASIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={occasion === o.id}
            onClick={() => setOccasion(o.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              occasion === o.id ? "bg-accent text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-accent"
            }`}
          >
            {o.id} ({OCCASION_LOOK_COUNTS[o.id]})
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-ink/60" aria-live="polite">
        Showing {filteredLooks.length} of {LOOKS.length} looks
      </p>

      {/* Whole-look try-on studio */}
      <div ref={studioRef} className="scroll-mt-24">
        {tryLook ? (
          <section className="mt-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Try the look: {tryLook.name}
                </h2>
                <p className="mt-1 text-ink/60">
                  One photo, every piece — work through the outfit piece by piece and see the whole
                  look on you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTryLookId(null)}
                className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 ring-1 ring-ink/20 hover:ring-ink"
              >
                Close the fitting room
              </button>
            </div>
            <TryOnStudio key={tryLook.id} look={{ name: tryLook.name, products: tryLookProducts }} />
          </section>
        ) : (
          <div className="mt-8 rounded-[2rem] bg-accent p-8 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-200">
              New — try a whole look, not just one piece
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              See the entire outfit on you.
            </h2>
            <p className="mt-2 max-w-xl leading-relaxed text-white/85">
              Pick any look below and try it on piece by piece with a single photo — the fitting
              room keeps your photo while you work through the jacket, the trousers, the boots.
            </p>
            <button
              type="button"
              onClick={() => startLookTryOn(LOOKS[0].id)}
              className="mt-5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-orange-100 active:scale-[0.98]"
            >
              Try the first look →
            </button>
          </div>
        )}
      </div>

      {filteredLooks.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/10">
          No looks for this occasion yet.
        </p>
      ) : (
        <div className="mt-10 space-y-10">
          {filteredLooks.map((look, i) => (
            <article
            key={look.id}
            id={look.id}
            className="group animate-fade-up scroll-mt-24 overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10 transition hover:shadow-[0_24px_60px_-30px_rgba(28,25,23,0.45)]"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <div className="grid lg:grid-cols-2">
              <div className={`relative min-h-[300px] overflow-hidden lg:min-h-[420px] ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <SafeImage
                  src={look.image}
                  alt={look.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                  Look {String(i + 1).padStart(2, "0")} · {look.productIds.length} {look.productIds.length === 1 ? "piece" : "pieces"}
                </span>
              </div>
              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Look</p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">{look.name}</h2>
                <p className="mt-2 leading-relaxed text-ink/65">{look.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lookOccasions(look).map((occ) => (
                    <span
                      key={occ}
                      className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-ink/70 ring-1 ring-ink/10"
                    >
                      {occ}
                    </span>
                  ))}
                </div>

                <ul className="mt-5 space-y-3">
                  {look.productIds.map((pid) => {
                    const p = getProduct(pid);
                    if (!p) return null;
                    return (
                      <li key={pid} className="flex items-center gap-3">
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10">
                          <SafeImage src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${p.id}`} className="block truncate text-sm font-semibold text-ink hover:text-accent">
                            {p.name}
                          </Link>
                          <p className="text-xs text-ink/55">
                            {formatPrice(p.price)} · {p.fit}
                          </p>
                        </div>
                        <Link
                          href={`/product/${p.id}`}
                          className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/20 hover:ring-ink"
                        >
                          Try on →
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                  <p className="text-sm text-ink/60">
                    Whole look: <strong className="text-lg text-ink">{formatPrice(lookTotal(look))}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startLookTryOn(look.id)}
                      className={`rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
                        tryLookId === look.id
                          ? "bg-accent text-white"
                          : "text-ink ring-1 ring-ink/20 hover:ring-ink"
                      }`}
                    >
                      {tryLookId === look.id ? "✓ Trying this look" : "Try the look"}
                    </button>
                    <AddWholeLookButton productIds={look.productIds} total={lookTotal(look)} />
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
        </div>
      )}
    </div>
  );
}
