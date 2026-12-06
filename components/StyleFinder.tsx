"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SafeImage from "@/components/SafeImage";
import ProductCard from "@/components/ProductCard";
import TryOnStudio from "@/components/TryOnStudio";
import { OCCASIONS, getProduct, lookOccasions, lookTotal, type Occasion } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";
import { WEATHER_PICKS, findStyle, type WeatherPick } from "@/lib/styleFinder";

type TryTarget = { kind: "look"; id: string } | { kind: "item"; id: string } | null;

function parseOccasion(v: string | null): Occasion | null {
  return OCCASIONS.some((o) => o.id === v) ? (v as Occasion) : null;
}

function parseWeather(v: string | null): WeatherPick | null {
  return WEATHER_PICKS.some((w) => w.id === v) ? (v as WeatherPick) : null;
}

const WEATHER_ICON: Record<WeatherPick, string> = { Cold: "❄", Mild: "⛅", Warm: "☀" };

export default function StyleFinder() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [occasion, setOccasion] = useState<Occasion | null>(() => parseOccasion(params.get("occasion")));
  const [weather, setWeather] = useState<WeatherPick | null>(() => parseWeather(params.get("weather")));
  const [tryTarget, setTryTarget] = useState<TryTarget>(null);
  const studioRef = useRef<HTMLDivElement>(null);

  function syncUrl(o: Occasion | null, w: WeatherPick | null) {
    const sp = new URLSearchParams();
    if (o) sp.set("occasion", o);
    if (w) sp.set("weather", w);
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function pickOccasion(o: Occasion) {
    setOccasion(o);
    setTryTarget(null);
    syncUrl(o, weather);
  }

  function pickWeather(w: WeatherPick) {
    setWeather(w);
    setTryTarget(null);
    syncUrl(occasion, w);
  }

  function startTryOn(target: NonNullable<TryTarget>) {
    setTryTarget(target);
    requestAnimationFrame(() => {
      setTimeout(() => studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    });
  }

  const result = occasion && weather ? findStyle(occasion, weather) : null;

  const tryLook = tryTarget?.kind === "look" ? result?.looks.find((l) => l.look.id === tryTarget.id) : undefined;
  const tryItem = tryTarget?.kind === "item" ? getProduct(tryTarget.id) : undefined;

  return (
    <div>
      {/* Step 1 — occasion */}
      <section className="mt-8 rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">1</span>
          Where are you going?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Pick an occasion">
          {OCCASIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={occasion === o.id}
              onClick={() => pickOccasion(o.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                occasion === o.id ? "bg-accent text-white" : "bg-cream text-ink ring-1 ring-ink/15 hover:ring-accent"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {occasion && (
          <p className="mt-2 text-xs text-ink/55">{OCCASIONS.find((o) => o.id === occasion)?.blurb}</p>
        )}
      </section>

      {/* Step 2 — weather pick (user choice, NOT a forecast) */}
      <section className="mt-4 rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">2</span>
          What weather are you dressing for?
        </h2>
        <p className="mt-1 text-xs font-medium text-ink/60" data-testid="weather-disclaimer">
          Your weather pick — not a live forecast. We don&apos;t look up the weather; you tell us.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Pick the weather you are dressing for">
          {WEATHER_PICKS.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={weather === w.id}
              onClick={() => pickWeather(w.id)}
              className={`rounded-2xl px-4 py-3 text-left transition ${
                weather === w.id ? "bg-ink text-white" : "bg-cream text-ink ring-1 ring-ink/15 hover:ring-ink"
              }`}
            >
              <span className="block text-sm font-semibold">
                <span aria-hidden="true">{WEATHER_ICON[w.id]}</span> {w.label}
              </span>
              <span className={`mt-0.5 block text-xs ${weather === w.id ? "text-white/70" : "text-ink/55"}`}>
                {w.hint}
              </span>
            </button>
          ))}
        </div>
      </section>

      {!result ? (
        <p className="mt-8 rounded-3xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/10">
          Pick an occasion and the weather you&apos;re dressing for to see matching looks and pieces.
        </p>
      ) : (
        <div className="mt-8" aria-live="polite">
          <p className="text-sm text-ink/60">
            {result.looks.length} {result.looks.length === 1 ? "look" : "looks"} + {result.items.length}{" "}
            {result.items.length === 1 ? "piece" : "pieces"} for{" "}
            <strong className="text-ink">{occasion}</strong> · <strong className="text-ink">{weather}</strong>{" "}
            (your pick — not a live forecast). Matched from each piece&apos;s real category and fabric.
          </p>

          {/* Try-on studio for the chosen look / piece */}
          <div ref={studioRef} className="scroll-mt-24">
            {(tryLook || tryItem) && (
              <section className="mt-6">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                      Try on: {tryLook ? tryLook.look.name : tryItem?.name}
                    </h2>
                    <p className="mt-1 text-ink/60">
                      {tryLook
                        ? "One photo, every piece — work through the outfit piece by piece."
                        : "Upload your photo (or pick a sample) and see this piece on you."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTryTarget(null)}
                    className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 ring-1 ring-ink/20 hover:ring-ink"
                  >
                    Close the fitting room
                  </button>
                </div>
                {tryLook ? (
                  <TryOnStudio
                    key={`look-${tryLook.look.id}`}
                    idPrefix="sf-"
                    look={{ name: tryLook.look.name, products: tryLook.products }}
                  />
                ) : tryItem ? (
                  <TryOnStudio key={`item-${tryItem.id}`} idPrefix="sf-" preselected={tryItem} />
                ) : null}
              </section>
            )}
          </div>

          {/* Looks */}
          {result.noExactLook ? (
            <p
              className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"
              data-testid="no-exact-look"
            >
              <strong>No exact look matches — here are the closest items.</strong> None of our{" "}
              styled looks for {occasion} fit a {weather?.toLowerCase()}-weather pick, so below are single
              pieces for {occasion}.
            </p>
          ) : (
            <section className="mt-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Looks for you</h2>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {result.looks.map(({ look, products, reason }) => (
                  <article
                    key={look.id}
                    className="flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10"
                    data-testid="sf-look"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                      <SafeImage
                        src={look.image}
                        alt={look.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                        {products.length} {products.length === 1 ? "piece" : "pieces"} · {formatPrice(lookTotal(look))}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-xl font-semibold text-ink">{look.name}</h3>
                      <p className="mt-1.5 text-sm font-medium text-accent" data-testid="sf-reason">
                        {reason}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {lookOccasions(look).map((occ) => (
                          <span
                            key={occ}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                              occ === occasion ? "bg-accent/10 text-accent ring-accent/30" : "bg-cream text-ink/70 ring-ink/10"
                            }`}
                          >
                            {occ}
                          </span>
                        ))}
                      </div>
                      <ul className="mt-3 space-y-1 text-xs text-ink/60">
                        {products.map((p) => (
                          <li key={p.id}>
                            <span className="font-semibold text-ink">{p.name}</span> · {p.fabric}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => startTryOn({ kind: "look", id: look.id })}
                          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
                        >
                          Try on
                        </button>
                        <Link
                          href={`/lookbook#${look.id}`}
                          className="rounded-full px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Single pieces */}
          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              {result.noExactLook ? "Closest pieces" : "Pieces to add"}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {result.items.map(({ product, reason, exact }) => (
                <div key={product.id} className="flex flex-col" data-testid="sf-item">
                  <ProductCard product={product} />
                  <p className="mt-2 text-sm font-medium text-accent" data-testid="sf-reason">
                    {reason}
                  </p>
                  {!exact && (
                    <p className="mt-1 text-xs text-ink/50">Matches the occasion, not your weather pick.</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startTryOn({ kind: "item", id: product.id })}
                      className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
                    >
                      Try on
                    </button>
                    <Link
                      href={`/product/${product.id}`}
                      className="rounded-full px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <p className="mt-8 text-xs text-ink/45">
            How we match: Cold = looks with outerwear or a knit top; Mild = no insulated outerwear (faux fur,
            shearling, down-alternative fill, wool coats); Warm = no outerwear and no knit tops. Occasions come
            from each piece&apos;s name, description, category and fabric. Your weather pick — not a live
            forecast.
          </p>
        </div>
      )}
    </div>
  );
}
