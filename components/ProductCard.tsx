"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { colorHex } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";
import { shopSourceOf } from "@/lib/catalogueFilter";
import { QuickAddButton } from "@/components/CartButtons";
import { WishlistButton } from "@/components/WishlistButton";
import { useCompare } from "@/lib/compare";
// QuickView renders nothing until opened — split it out of the grid's
// initial bundle and mount it on first open (TryOn r14).
const QuickView = dynamic(() => import("@/components/QuickView"), {
  ssr: false,
});

export default function ProductCard({ product }: { product: Product }) {
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickMounted, setQuickMounted] = useState(false);
  if (quickOpen && !quickMounted) setQuickMounted(true);
  const { isCompared, toggle: toggleCompare, canAdd } = useCompare();
  const compared = isCompared(product.id);
  const compareFull = !compared && !canAdd;
  const source = shopSourceOf(product);
  return (
    <article className="group overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 transition hover:shadow-[0_20px_50px_-25px_rgba(28,25,23,0.4)]">
      <div className="relative">
        <Link href={`/product/${product.id}`} className="block">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream">
            <SafeImage
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            {product.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                {product.badge}
              </span>
            )}
          </div>
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <WishlistButton productId={product.id} productName={product.name} size="sm" />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">{product.category}</p>
            <Link href={`/product/${product.id}`}>
              <h3 className="mt-0.5 font-semibold text-ink hover:text-accent">{product.name}</h3>
            </Link>
          </div>
          <p className="whitespace-nowrap text-sm font-bold text-ink">
            {formatPrice(product.price)}
            {product.compareAt && (
              <span className="ml-1 text-xs font-normal text-ink/65 line-through">{formatPrice(product.compareAt)}</span>
            )}
          </p>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink/65">{product.blurb}</p>
        <p className="mt-2 text-xs text-ink/65">
          {product.rating !== undefined && product.reviews !== undefined
            ? `★ ${product.rating} (${product.reviews} ${product.reviews === 1 ? "review" : "reviews"})`
            : "—"} · {product.fit}
        </p>
        <p className="mt-1 text-[11px] text-ink/65">
          {source.host && product.shopUrl ? (
            <a
              href={product.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View original listing for ${product.name} on ${source.label} (opens in a new tab)`}
              className="font-medium text-accent hover:underline"
            >
              Original listing · {source.label} ↗
            </a>
          ) : (
            "Source unavailable"
          )}
        </p>
        <div className="mt-2 flex items-center gap-1.5" aria-label={`Colours: ${product.colors.join(", ")}`}>
          {product.colors.map((c) => (
            <span
              key={c}
              title={c}
              className="h-4 w-4 rounded-full ring-1 ring-ink/20"
              style={{ backgroundColor: colorHex(c) }}
            />
          ))}
          <span className="ml-1 text-[11px] text-ink/65">
            {product.colors.length} {product.colors.length === 1 ? "colour" : "colours"}
          </span>
        </div>
        <Link
          href={`/product/${product.id}`}
          className="mt-3 block rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-accent"
        >
          Try it on
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="min-w-[6.75rem] flex-1 [&>button]:mt-0">
            <QuickAddButton product={product} />
          </div>
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            aria-label={`Quick view ${product.name}`}
            className="shrink-0 rounded-full px-3.5 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
          >
            Quick view
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            disabled={compareFull}
            aria-pressed={compared}
            aria-label={
              compared
                ? `Remove ${product.name} from compare`
                : `Add ${product.name} to compare`
            }
            title={compareFull ? "Compare holds up to 3 pieces" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
              compared
                ? "bg-ink text-white ring-1 ring-ink hover:bg-accent hover:ring-accent"
                : "bg-white text-ink ring-1 ring-ink/20 hover:ring-ink"
            }`}
          >
            {compared ? "✓ Compared" : "＋ Compare"}
          </button>
        </div>
      </div>
      {quickMounted && (
        <QuickView product={product} open={quickOpen} onClose={() => setQuickOpen(false)} />
      )}
    </article>
  );
}
