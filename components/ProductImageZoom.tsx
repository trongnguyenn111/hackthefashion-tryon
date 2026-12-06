"use client";

import { useCallback, useEffect, useState } from "react";
import SafeImage from "@/components/SafeImage";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

/**
 * Product photo with click-to-zoom lightbox.
 *
 * A product page with a single small photo is a classic conversion leak —
 * shoppers want to inspect fabric and detail. Clicking the photo opens a
 * fullscreen overlay with the large image; Esc, the × button, or tapping the
 * backdrop closes it, and body scroll locks while it is open.
 */
export default function ProductImageZoom({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge photo of ${product.name}`}
        className="group relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition duration-500 group-hover:scale-[1.02]"
          priority
        />
        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {product.badge}
          </span>
        )}
        <span className="absolute bottom-4 right-4 rounded-full bg-ink/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition group-hover:bg-ink">
          Click to enlarge
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged photo of ${product.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close enlarged photo"
            className="absolute right-4 top-4 rounded-full bg-white px-3.5 py-2 text-lg font-bold leading-none text-ink hover:bg-orange-100"
          >
            ×
          </button>
          <div
            className="relative max-h-[88vh] w-auto max-w-full overflow-hidden rounded-3xl ring-1 ring-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={product.image}
              alt={product.name}
              width={1200}
              height={1600}
              sizes="90vw"
              className="max-h-[88vh] w-auto object-contain"
            />
          </div>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/70 px-4 py-1.5 text-xs font-medium text-white">
            {product.name} — {formatPrice(product.price)}
          </p>
        </div>
      )}
    </>
  );
}
