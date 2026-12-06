"use client";

import { useEffect, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";
import { WishlistButton } from "@/components/WishlistButton";
import SizePills from "@/components/SizePills";
import { defaultSizeFor, useCart } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

/**
 * Product buy box + sticky quick-buy bar.
 *
 * The inline box (size select + Add to cart + wishlist) owns the size state.
 * A fixed bar at the bottom of the viewport shows the same product, price and
 * size — sharing that state — whenever the inline box has scrolled out of
 * view, so the buy action is always one tap away on mobile (the classic
 * Baymard sticky-CTA pattern). The bar hides again when the box scrolls back
 * into view, and the × dismisses it until the next time the box re-enters.
 */
export default function ProductBuy({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [size, setSize] = useState(defaultSizeFor(product));
  const [added, setAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const activeSize = product.sizes.includes(size) ? size : defaultSizeFor(product);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowBar(false);
          setDismissed(false);
        } else {
          setShowBar(true);
        }
      },
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function handleAdd() {
    addItem(product, activeSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  // Size as visible pill buttons (Baymard: shoppers read all options + stock
  // at a glance; a dropdown hides them). The sticky bar keeps a compact
  // <select> because it has ~64px of height to work with.
  const sizePills = (
    <div>
      <p className="text-xs font-medium text-ink/60">
        Size — <span className="font-semibold text-ink">{activeSize}</span>
        <span className="ml-2 font-normal text-ink/50">· {product.fit}</span>
      </p>
      <div className="mt-2">
        <SizePills
          sizes={product.sizes}
          value={activeSize}
          onChange={setSize}
          ariaLabel={`Choose a size for ${product.name}`}
        />
      </div>
    </div>
  );

  return (
    <>
      <div ref={boxRef}>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            {sizePills}
            <button
              type="button"
              onClick={handleAdd}
              className="mt-3 w-full rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-ink"
            >
              {added ? "✓ Added to cart" : `Add to cart — ${formatPrice(product.price)}`}
            </button>
          </div>
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>

      {showBar && !dismissed && (
        <div
          role="region"
          aria-label={`Quick buy: ${product.name}`}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 shadow-[0_-8px_30px_-12px_rgba(28,25,23,0.35)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
            <div className="relative hidden h-12 w-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10 sm:block">
              <SafeImage src={product.image} alt="" fill sizes="40px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
              <p className="text-xs text-ink/60">
                {formatPrice(product.price)}
                {product.compareAt && <span className="ml-1 line-through">{formatPrice(product.compareAt)}</span>}
              </p>
            </div>
            <label className="sr-only" htmlFor={`size-bar-${product.id}`}>
              Choose a size for {product.name}
            </label>
            <select
              id={`size-bar-${product.id}`}
              value={activeSize}
              onChange={(e) => setSize(e.target.value)}
              aria-label={`Choose a size for ${product.name}`}
              className="w-20 shrink-0 rounded-full border border-ink/15 bg-white px-2 py-2 text-sm font-medium outline-none focus:border-accent"
            >
              {product.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAdd}
              className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
            >
              {added ? "✓ Added" : `Add — ${formatPrice(product.price)}`}
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Hide quick buy bar"
              className="shrink-0 rounded-full px-2 py-1 text-lg leading-none text-ink/50 hover:bg-ink/5 hover:text-ink"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
