"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import ProductCard from "@/components/ProductCard";
import { AddWholeLookButton } from "@/components/CartButtons";
import TryOnStudio from "@/components/TryOnStudio";
import {
  complementaryFor,
  getProduct,
  looksContaining,
  lookTotal,
  type Product,
} from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

export default function CompleteTheLook({ product }: { product: Product }) {
  const [tryLookId, setTryLookId] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);

  const looks = looksContaining(product.id).map((look) => ({
    look,
    products: look.productIds
      .map((id) => getProduct(id))
      .filter((p): p is Product => Boolean(p)),
    total: lookTotal(look),
  }));

  const activeLook = looks.find((entry) => entry.look.id === tryLookId) ?? null;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const sync = () => {
      setCanScrollLeft(el.scrollLeft > 2);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const raf = window.requestAnimationFrame(sync);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [product.id, looks.length]);

  function scrollByCard(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.querySelector("article")?.clientWidth ?? 320;
    el.scrollBy({ left: dir * (cardWidth + 20), behavior: "smooth" });
  }

  function startLookTryOn(lookId: string) {
    setTryLookId(lookId);
    requestAnimationFrame(() => {
      setTimeout(() => studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    });
  }

  if (looks.length === 0) {
    const related = complementaryFor(product, 3);
    return (
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Complete the look
        </h2>
        <p className="mt-1 text-sm text-ink/60">
          Pieces styled to pair with this one — different categories that finish the outfit.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Complete the look
            </h2>
            <p className="mt-1 text-sm text-ink/60">
              Styled outfits featuring this piece — try every item on yourself or shop the whole look.
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label="Scroll looks left"
              disabled={!canScrollLeft}
              onClick={() => scrollByCard(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink ring-1 ring-ink/15 transition hover:ring-ink disabled:cursor-default disabled:opacity-35 disabled:hover:ring-ink/15"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Scroll looks right"
              disabled={!canScrollRight}
              onClick={() => scrollByCard(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink ring-1 ring-ink/15 transition hover:ring-ink disabled:cursor-default disabled:opacity-35 disabled:hover:ring-ink/15"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-0.5 py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {looks.map(({ look, products, total }, i) => {
            const isTrying = tryLookId === look.id;
            return (
              <article
                key={look.id}
                className="group animate-fade-up flex w-[85vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 transition hover:shadow-[0_20px_50px_-25px_rgba(28,25,23,0.4)] sm:w-80"
                style={{ animationDelay: `${i * 75}ms` }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                  <SafeImage
                    src={look.image}
                    alt={look.name}
                    fill
                    sizes="(max-width: 640px) 85vw, 320px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    {products.length} {products.length === 1 ? "piece" : "pieces"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                    Curated look
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
                    {look.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/65">
                    {look.description}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {products.map((p) => {
                      const isCurrent = p.id === product.id;
                      return (
                        <li key={p.id}>
                          <Link
                            href={`/product/${p.id}`}
                            className={`flex items-center gap-2.5 rounded-xl p-1.5 transition ${
                              isCurrent
                                ? "bg-accent/5 ring-1 ring-accent/25"
                                : "hover:bg-cream"
                            }`}
                          >
                            <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-cream ring-1 ring-ink/10">
                              <SafeImage
                                src={p.image}
                                alt={p.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-ink hover:text-accent">
                                {p.name}
                              </span>
                              <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink/55">
                                <span>{formatPrice(p.price)}</span>
                                {isCurrent && (
                                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                                    This piece
                                  </span>
                                )}
                              </span>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-auto pt-4">
                    <div className="border-t border-ink/10 pt-4">
                      <p className="flex items-baseline justify-between text-sm text-ink/60">
                        <span>Whole look: </span>
                        <strong className="text-lg font-bold text-ink">{formatPrice(total)}</strong>
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <button
                          type="button"
                          aria-pressed={isTrying}
                          onClick={() => startLookTryOn(look.id)}
                          className={`w-full rounded-full px-4 py-2.5 text-sm font-semibold text-white transition active:scale-[0.98] ${
                            isTrying
                              ? "bg-ink ring-2 ring-accent ring-offset-2"
                              : "bg-accent hover:bg-ink"
                          }`}
                        >
                          {isTrying ? "✓ Trying this look" : "Try the whole look"}
                        </button>
                        <div className="[&>button]:w-full [&>button]:bg-white [&>button]:text-ink [&>button]:ring-1 [&>button]:ring-ink/20 [&>button:hover]:bg-ink [&>button:hover]:text-white">
                          <AddWholeLookButton productIds={look.productIds} total={total} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div ref={studioRef} className="scroll-mt-24">
        {activeLook && (
          <section className="mt-8 animate-fade-up">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Try the look: {activeLook.look.name}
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
            <TryOnStudio
              key={activeLook.look.id}
              look={{ name: activeLook.look.name, products: activeLook.products }}
              idPrefix="look-"
            />
          </section>
        )}
      </div>
    </>
  );
}
