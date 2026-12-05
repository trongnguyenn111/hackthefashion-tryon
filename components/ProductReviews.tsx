import { fitFeedback, sampleReviews, type Product } from "@/lib/products";

/**
 * Reviews + fit consensus (demo catalogue data).
 * The fit bar is the 5-point consensus used by top fashion stores in 2026,
 * centred on this product's own fit label; the written reviews are sample
 * reviews generated from the product's own attributes.
 */
export default function ProductReviews({ product }: { product: Product }) {
  const fit = fitFeedback(product);
  const reviews = sampleReviews(product);
  const peak = fit.reduce((a, b) => (b.pct > a.pct ? b : a), fit[0]);

  return (
    <section aria-label="Reviews and fit feedback" className="mt-14">
      <h2 className="text-xl font-bold tracking-tight text-ink">What shoppers say</h2>
      <p className="mt-1 text-sm text-ink/55">
        Sample reviews from our demo catalogue · {product.reviews} reviews · ★ {product.rating}
      </p>

      {/* Fit consensus */}
      <div className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
        <p className="text-sm font-semibold text-ink">
          Fit feedback — most shoppers say: <span className="text-accent">{peak.label}</span>
        </p>
        <div className="mt-4 space-y-2.5">
          {fit.map((f) => (
            <div key={f.label} className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="w-28 shrink-0 text-right text-ink/60">{f.label}</span>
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
        <p className="mt-3 text-xs text-ink/50">
          Based on fit feedback for this piece. Cut: {product.fit} — the SizeFit recommender above
          already adjusts for it.
        </p>
      </div>

      {/* Written reviews */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {reviews.map((r) => (
          <article key={r.name} className="rounded-3xl bg-white p-5 ring-1 ring-ink/10">
            <p className="text-sm font-semibold text-accent" aria-label={`${r.rating} out of 5 stars`}>
              {"★".repeat(r.rating)}
              {"☆".repeat(5 - r.rating)}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">&ldquo;{r.text}&rdquo;</p>
            <p className="mt-3 text-xs font-medium text-ink/55">
              {r.name} · Verified demo purchase
            </p>
            <p className="mt-1 text-xs text-ink/50">
              {r.context} · Fit: {r.fit}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
