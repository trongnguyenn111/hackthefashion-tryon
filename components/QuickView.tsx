"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import SizePills from "@/components/SizePills";
import { WishlistButton } from "@/components/WishlistButton";
import { colorHex } from "@/lib/products";
import { defaultSizeFor, useCart } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

/**
 * Quick View — see a product without leaving the grid.
 *
 * The grid is where shoppers compare; forcing a full page load per item
 * breaks that flow (and loses the scroll position). The sheet shows the
 * photo, price, colours, sizes and an Add to cart — the whole "do I want
 * this?" decision — with a link to the full page for the fitting room.
 * Bottom sheet on mobile, centred dialog on desktop. Esc / backdrop / ×
 * close it; body scroll locks while open.
 */
export default function QuickView({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [size, setSize] = useState(defaultSizeFor(product));
  const [added, setAdded] = useState(false);
  const activeSize = product.sizes.includes(size) ? size : defaultSizeFor(product);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  // Reset the size picker each time a different product is opened.
  // (Each ProductCard owns its own QuickView instance for one product, so
  // the initial useState above is already per-product — no reset effect
  // needed. An effect that calls setState directly is a lint error here.)

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-ink/50" />
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 rounded-full bg-white px-3 py-1.5 text-lg font-bold leading-none text-ink shadow ring-1 ring-ink/10 hover:bg-cream"
        >
          ×
        </button>
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream sm:rounded-l-[2rem]">
            <SafeImage
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                {product.badge}
              </span>
            )}
          </div>
          <div className="flex flex-col p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{product.category}</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">{product.name}</h2>
            {product.rating !== undefined && product.reviews !== undefined && (
              <p className="mt-1 text-sm text-ink/60">
                ★ {product.rating} · {product.reviews} {product.reviews === 1 ? "review" : "reviews"}
              </p>
            )}
            <p className="mt-2 text-2xl font-bold text-ink">
              {formatPrice(product.price)}
              {product.compareAt && (
                <span className="ml-2 text-base font-normal text-ink/45 line-through">
                  {formatPrice(product.compareAt)}
                </span>
              )}
            </p>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink/70">{product.blurb}</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/60">
              Colours:
              {product.colors.map((c) => (
                <span
                  key={c}
                  title={c}
                  className="inline-block h-4 w-4 rounded-full ring-1 ring-ink/25"
                  style={{ backgroundColor: colorHex(c) }}
                />
              ))}
              <span className="ml-1">{product.colors.join(", ")}</span>
            </p>
            <p className="mt-1 text-xs text-ink/60">
              Fit: {product.fit} · {product.fabric}
            </p>
            <div className="mt-4">
              <p className="text-xs font-medium text-ink/60">
                Size — <span className="font-semibold text-ink">{activeSize}</span>
              </p>
              <div className="mt-2">
                <SizePills
                  sizes={product.sizes}
                  value={activeSize}
                  onChange={setSize}
                  ariaLabel={`Choose a size for ${product.name}`}
                  small
                />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  addItem(product, activeSize);
                  setAdded(true);
                  window.setTimeout(() => setAdded(false), 2000);
                }}
                className="flex-1 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {added ? "✓ Added to cart" : `Add to cart — ${formatPrice(product.price)}`}
              </button>
              <WishlistButton productId={product.id} productName={product.name} />
            </div>
            <Link
              href={`/product/${product.id}`}
              className="mt-3 block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
            >
              View full details &amp; try it on →
            </Link>
            <p className="mt-3 text-xs text-ink/50">
              Free shipping over $75 (demo) · 30-day returns · Try it on before you buy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
