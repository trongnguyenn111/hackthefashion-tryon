"use client";

import { useState } from "react";
import { defaultSizeFor, useCart } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";
import { useLanguage } from "@/lib/i18n";

/** Header cart button with item-count badge. */
export function CartButton() {
  const { count, openCart } = useCart();
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={t(count === 1 ? "nav.cartItemOne" : "nav.cartItemsMany", { count })}
      className="relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium hover:bg-ink/5"
    >
      {t("nav.cart")}
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}

/** "Add to cart" with a size picker (product page). */
export function AddToCartButton({ product, className }: { product: Product; className?: string }) {
  const { addItem } = useCart();
  const [size, setSize] = useState(defaultSizeFor(product));
  const [added, setAdded] = useState(false);
  const activeSize = product.sizes.includes(size) ? size : defaultSizeFor(product);
  return (
    <div className={className}>
      <label className="block">
        <span className="text-xs font-medium text-ink/65">Size</span>
        <select
          value={activeSize}
          onChange={(e) => setSize(e.target.value)}
          aria-label={`Choose a size for ${product.name}`}
          className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-accent"
        >
          {product.sizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={() => {
          addItem(product, activeSize);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
        className="mt-3 w-full rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-ink"
      >
        {added ? "✓ Added to cart" : `Add to cart — ${formatPrice(product.price)}`}
      </button>
    </div>
  );
}

/** Compact quick-add (product cards). Adds the default size. */
export function QuickAddButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        addItem(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }}
      className="mt-2 w-full rounded-full px-4 py-2.5 text-center text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
    >
      {added ? "✓ Added to cart" : "Add to cart"}
    </button>
  );
}

/** "Shop the whole look" — adds every product of a lookbook outfit at once. */
export function AddWholeLookButton({ productIds, total }: { productIds: string[]; total: number }) {
  const { addLook } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        addLook(productIds);
        setAdded(true);
        setTimeout(() => setAdded(false), 2500);
      }}
      className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
    >
      {added ? "✓ Whole look added" : `Shop the whole look — ${formatPrice(total)}`}
    </button>
  );
}
