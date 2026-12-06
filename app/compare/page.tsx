"use client";

import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import { useCompare } from "@/lib/compare";
import { colorHex, occasionsFor } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

export default function ComparePage() {
  const { products, count, remove, clear } = useCompare();

  if (count < 2) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Compare pieces
        </h1>
        <div className="mt-8 rounded-[2rem] bg-white p-10 text-center ring-1 ring-ink/10">
          <p className="text-base text-ink/70">Pick at least two pieces to compare.</p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent"
          >
            Browse the shop →
          </Link>
        </div>
      </div>
    );
  }

  const lowestPrice = Math.min(...products.map((p) => p.price));
  const ratings = products.filter((p) => p.rating !== undefined).map((p) => p.rating!);
  const highestRating = ratings.length > 0 ? Math.max(...ratings) : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Compare pieces
          </h1>
          <p className="mt-2 text-sm text-ink/60" aria-live="polite">
            {count} pieces selected
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className="rounded-full px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
          >
            ← Back to shop
          </Link>
          <button
            type="button"
            onClick={clear}
            className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 ring-1 ring-ink/20 transition hover:ring-ink"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl bg-white ring-1 ring-ink/10">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10 bg-cream/60">
              <th scope="col" className="w-36 p-4 text-xs font-bold uppercase tracking-wider text-ink/50">
                Feature
              </th>
              {products.map((p) => (
                <th key={p.id} scope="col" className="min-w-[200px] p-4 align-top">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${p.id}`}
                        className="text-base font-semibold text-ink hover:text-accent"
                      >
                        {p.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        aria-label={`Remove ${p.name} from compare`}
                        className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium text-ink/60 ring-1 ring-ink/15 transition hover:ring-ink hover:text-ink"
                      >
                        Remove
                      </button>
                    </div>
                    <div>
                      <Link
                        href={`/product/${p.id}`}
                        className="inline-block rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-accent"
                      >
                        Try it on
                      </Link>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {/* Photo */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Photo
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4">
                  <Link
                    href={`/product/${p.id}`}
                    className="relative block h-36 w-28 overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10"
                  >
                    <SafeImage
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>
                </td>
              ))}
            </tr>

            {/* Price */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Price
              </th>
              {products.map((p) => {
                const isBestPrice = p.price === lowestPrice;
                const savings = p.compareAt && p.compareAt > p.price ? p.compareAt - p.price : 0;
                return (
                  <td
                    key={p.id}
                    className={`p-4 ${isBestPrice ? "bg-emerald-50/60" : ""}`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-ink">{formatPrice(p.price)}</span>
                      {p.compareAt && (
                        <span className="text-xs text-ink/45 line-through">{formatPrice(p.compareAt)}</span>
                      )}
                      {savings > 0 && (
                        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
                          Save {formatPrice(savings)}
                        </span>
                      )}
                      {isBestPrice && (
                        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                          Best price
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Rating */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Rating
              </th>
              {products.map((p) => {
                const isTopRated = p.rating !== undefined && p.rating === highestRating;
                return (
                  <td
                    key={p.id}
                    className={`p-4 ${isTopRated ? "bg-amber-50/60" : ""}`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {p.rating !== undefined && p.reviews !== undefined ? (
                        <>
                          <span className="font-medium text-ink">
                            ★ {p.rating} <span className="text-ink/60">({p.reviews})</span>
                          </span>
                          {isTopRated && (
                            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-white">
                              Top rated
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-ink/45">—</span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Category */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Category
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4 text-ink">
                  {p.category}
                </td>
              ))}
            </tr>

            {/* Brand */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Brand
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4 font-medium text-ink">
                  {p.brand}
                </td>
              ))}
            </tr>

            {/* Fit */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Fit
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4 text-ink/80">
                  {p.fit}
                </td>
              ))}
            </tr>

            {/* Fabric */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Fabric
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4 text-ink/80">
                  {p.fabric}
                </td>
              ))}
            </tr>

            {/* Colours */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Colours
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {p.colors.map((c) => (
                      <span key={c} className="inline-flex items-center gap-1.5 text-xs text-ink/80">
                        <span
                          className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-ink/20"
                          style={{ backgroundColor: colorHex(c) }}
                        />
                        {c}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>

            {/* Sizes */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Sizes
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4 text-ink/80">
                  <span className="font-semibold text-ink">
                    {p.sizes.length} {p.sizes.length === 1 ? "size" : "sizes"}:
                  </span>{" "}
                  {p.sizes.join(", ")}
                </td>
              ))}
            </tr>

            {/* Occasions */}
            <tr>
              <th scope="row" className="p-4 font-semibold text-ink/70">
                Occasions
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {occasionsFor(p).map((occ) => (
                      <span
                        key={occ}
                        className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-ink/75 ring-1 ring-ink/10"
                      >
                        {occ}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
