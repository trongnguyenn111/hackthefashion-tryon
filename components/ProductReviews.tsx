"use client";

import { useState, useSyncExternalStore } from "react";
import { fitFeedback, ratingDistribution, sampleReviews, type Product } from "@/lib/products";

const HELPFUL_CHANGE_EVENT = "vt-helpful-change";
const memoryFallback = new Map<string, string>();

function subscribeHelpful(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(HELPFUL_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(HELPFUL_CHANGE_EVENT, onStoreChange);
  };
}

function readStoredHelpful(storageKey: string): string | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw !== null) return raw;
  } catch {
    // Fall back to in-memory map if localStorage is unavailable.
  }
  return memoryFallback.get(storageKey) ?? null;
}

function writeStoredHelpful(storageKey: string, nextCount: number) {
  const serialized = String(nextCount);
  memoryFallback.set(storageKey, serialized);
  try {
    window.localStorage.setItem(storageKey, serialized);
  } catch {
    // Ignore storage quota / privacy mode errors; memoryFallback keeps UI responsive.
  }
  window.dispatchEvent(new Event(HELPFUL_CHANGE_EVENT));
}

function HelpfulButton({
  productId,
  reviewerName,
  baseCount,
}: {
  productId: string;
  reviewerName: string;
  baseCount: number;
}) {
  const storageKey = `vt-helpful-${productId}-${reviewerName}`;
  const raw = useSyncExternalStore(
    subscribeHelpful,
    () => readStoredHelpful(storageKey),
    () => null,
  );

  const parsed = raw !== null ? Number(raw) : NaN;
  // Only the exact "base + my vote" value counts; a tampered huge number
  // in localStorage must not inflate the displayed helpful count.
  const voted = Number.isFinite(parsed) && parsed === baseCount + 1;
  const count = voted ? baseCount + 1 : baseCount;

  function handleToggle() {
    const nextCount = voted ? baseCount : baseCount + 1;
    writeStoredHelpful(storageKey, nextCount);
  }

  return (
    <div className="mt-3 border-t border-ink/10 pt-3">
      <button
        type="button"
        aria-pressed={voted}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition active:scale-[0.98] ${
          voted
            ? "bg-accent/10 font-semibold text-accent ring-1 ring-accent/30"
            : "bg-cream text-ink/65 ring-1 ring-ink/10 hover:text-ink hover:ring-ink/25"
        }`}
      >
        Was this helpful? <span className="font-semibold">Yes ({count})</span>
      </button>
    </div>
  );
}

/**
 * Reviews + rating breakdown + fit consensus.
 * Honest split (round 18): the star rating and review count are REAL —
 * verified from the product's own retail listing (this section only renders
 * when `rating` + `reviews` exist). The written reviews are SAMPLES
 * generated from the product's own attributes, and the distribution + fit
 * bars are illustrations derived from that real rating and the fit label.
 */
export default function ProductReviews({ product }: { product: Product }) {
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const expanded = expandedProductId === product.id;

  // Hide entire section when no verified rating exists
  if (product.rating === undefined || product.reviews === undefined) {
    return null;
  }

  const fit = fitFeedback(product);
  const stars = ratingDistribution(product);
  const reviews = sampleReviews(product);
  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);
  const peak = fit.reduce((a, b) => (b.pct > a.pct ? b : a), fit[0]);

  return (
    <section aria-label="Reviews and fit feedback" className="mt-14">
      <h2 className="text-xl font-bold tracking-tight text-ink">What shoppers say</h2>
      <p className="mt-1 text-sm text-ink/65">
        ★ {product.rating} · {product.reviews}{" "}
        {product.reviews === 1 ? "real rating" : "real ratings"} · the written reviews below are
        samples
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Rating distribution 5★ → 1★ */}
        <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-ink">
              Rating breakdown — <span className="text-accent">★ {product.rating}</span> out of 5
            </p>
            <span className="text-xs text-ink/65">
              {product.reviews} total {product.reviews === 1 ? "rating" : "ratings"}
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {stars.map((b) => (
              <div key={b.stars} className="flex items-center gap-3 text-xs sm:text-sm">
                <span className="w-10 shrink-0 text-right font-medium text-ink/70">{b.stars}★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className={`h-full rounded-full ${b.stars === 5 ? "bg-accent" : "bg-ink/35"}`}
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-xs text-ink/65 sm:text-sm">
                  <strong className="font-semibold text-ink">{b.pct}%</strong> ({b.count})
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink/65">
            Illustrative breakdown derived from the real rating and count above.
          </p>
        </div>

        {/* Fit consensus */}
        <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
          <p className="text-sm font-semibold text-ink">
            Fit feedback — most shoppers say: <span className="text-accent">{peak.label}</span>
          </p>
          <div className="mt-4 space-y-2.5">
            {fit.map((f) => (
              <div key={f.label} className="flex items-center gap-3 text-xs sm:text-sm">
                <span className="w-28 shrink-0 text-right text-ink/65">{f.label}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className={`h-full rounded-full ${f.label === peak.label ? "bg-accent" : "bg-ink/35"}`}
                    style={{ width: `${f.pct}%` }}
                  />
                </div>
                <span className="w-9 shrink-0 font-semibold text-ink">{f.pct}%</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink/65">
            Based on fit feedback for this piece. Cut: {product.fit} — the SizeFit recommender above
            already adjusts for it.
          </p>
        </div>
      </div>

      {/* Written reviews */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {visibleReviews.map((r) => (
          <article key={r.name} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-ink/10">
            <p className="text-sm font-semibold text-accent" aria-label={`${r.rating} out of 5 stars`}>
              {"★".repeat(r.rating)}
              {"☆".repeat(5 - r.rating)}
            </p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/75">&ldquo;{r.text}&rdquo;</p>
            <p className="mt-3 text-xs font-medium text-ink/65">
              {r.name} · Verified demo purchase
            </p>
            <p className="mt-1 text-xs text-ink/65">
              {r.context} · Fit: {r.fit}
            </p>
            <HelpfulButton
              productId={product.id}
              reviewerName={r.name}
              baseCount={r.helpful}
            />
          </article>
        ))}
      </div>

      {reviews.length > 3 && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpandedProductId(expanded ? null : product.id)}
            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-accent hover:text-accent active:scale-[0.98]"
          >
            {expanded ? "Show fewer" : `Show all ${reviews.length} reviews`}
          </button>
        </div>
      )}
    </section>
  );
}
