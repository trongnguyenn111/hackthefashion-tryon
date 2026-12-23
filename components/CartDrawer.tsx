"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { FREE_SHIPPING_THRESHOLD, useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { complementaryFor, getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";
import { resolveProductSource } from "@/lib/productSource";

/**
 * Cart drawer + demo checkout. No payment is taken: checkout is a demo
 * form (name + email only — never a card) that returns a demo order number.
 */
/** Per-piece shop links (r7): internal shop page always; verified original
 *  listing only where the catalogue carries a `shopUrl`, else unavailable. */
function CartShopLinks({ productId, onNavigate }: { productId: string; onNavigate: () => void }) {
  const source = resolveProductSource(productId);
  if (!source.productHref) return null;
  return (
    <p className="mt-1 flex flex-wrap gap-x-3 text-xs font-semibold">
      <Link href={source.productHref} onClick={onNavigate} className="text-ink underline-offset-4 hover:text-accent hover:underline">
        View in shop →
      </Link>
      {source.originalListingUrl ? (
        <a href={source.originalListingUrl} target="_blank" rel="noopener noreferrer" className="text-ink/65 underline-offset-4 hover:text-accent hover:underline">
          Original listing ↗
        </a>
      ) : (
        <span className="font-medium text-ink/65">Original listing unavailable</span>
      )}
    </p>
  );
}

export default function CartDrawer() {
  const { lines, count, subtotal, shipping, total, isOpen, closeCart, removeItem, setSize, setQty, clear, addItem } = useCart();
  const { isWished, toggle: toggleWish } = useWishlist();
  const [step, setStep] = useState<"cart" | "checkout" | "done">("cart");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  // Undo for Remove: keeps the last removed line for 6s (Baymard: removal
  // deserves an undo, not a "are you sure?" dialog).
  const [removed, setRemoved] = useState<{ productId: string; size: string; qty: number; name: string } | null>(null);
  const undoTimer = useRef<number | null>(null);

  const handleRemove = useCallback(
    (line: (typeof lines)[number]) => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
      setRemoved({ productId: line.productId, size: line.size, qty: line.qty, name: line.product.name });
      removeItem(line.productId, line.size);
      undoTimer.current = window.setTimeout(() => setRemoved(null), 6000);
    },
    [removeItem],
  );

  const undoRemove = useCallback(() => {
    if (!removed) return;
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    const product = getProduct(removed.productId);
    if (product) {
      addItem(product, removed.size);
      if (removed.qty > 1) setQty(removed.productId, removed.size, removed.qty);
    }
    setRemoved(null);
  }, [removed, addItem, setQty]);

  const saveForLater = useCallback(
    (line: (typeof lines)[number]) => {
      // Shoppers use the cart as a shortlist (Baymard: 42% save items in the
      // cart to buy later) — moving it to the wishlist keeps it one tap from
      // buying instead of losing it.
      if (!isWished(line.productId)) toggleWish(line.productId);
      removeItem(line.productId, line.size);
    },
    [isWished, toggleWish, removeItem],
  );

  useEffect(() => {
    return () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
    };
  }, []);

  const close = useCallback(() => {
    setStep("cart");
    setFormError(null);
    closeCart();
  }, [closeCart]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  if (!isOpen) return null;

  const activeStep = step === "checkout" && lines.length === 0 ? "cart" : step;

  // "Complete the look" upsell: pieces styled with what's already in the
  // cart (from the same lookbook looks), excluding items already in the cart.
  const inCartIds = new Set(lines.map((l) => l.productId));
  const upsell = (() => {
    const out: { id: string; name: string; price: number; image: string; product: (typeof lines)[number]["product"] }[] = [];
    const seen = new Set<string>();
    for (const line of lines) {
      for (const p of complementaryFor(line.product, 2)) {
        if (inCartIds.has(p.id) || seen.has(p.id)) continue;
        seen.add(p.id);
        out.push({ id: p.id, name: p.name, price: p.price, image: p.image, product: p });
        if (out.length >= 2) return out;
      }
    }
    return out;
  })();

  function startCheckout() {
    if (lines.length === 0) return;
    setFormError(null);
    setStep("checkout");
  }

  function placeDemoOrder() {
    if (!name.trim()) return setFormError("Please enter a name for the demo order.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setFormError("Please enter a valid email for the demo order.");
    const n = `DEMO-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
    setOrderNo(n);
    setStep("done");
    clear();
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div aria-hidden="true" onClick={close} className="absolute inset-0 bg-ink/50" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="text-lg font-bold text-ink">
            {activeStep === "done" ? "Demo order placed" : `Your cart (${count})`}
          </h2>
          <button type="button" onClick={close} aria-label="Close cart" className="rounded-full px-3 py-1 text-xl text-ink/65 hover:bg-ink/5 hover:text-ink">
            ×
          </button>
        </div>

        {activeStep === "done" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-4xl" aria-hidden="true">✓</p>
            <p className="text-lg font-bold text-ink">Thank you, {name.trim()}!</p>
            <p className="text-sm text-ink/65">
              Demo order <strong className="text-ink">{orderNo}</strong> is confirmed. This is a
              demo checkout — no payment was taken, no card was asked for, and nothing will be
              shipped. A confirmation would go to {email.trim()}.
            </p>
            <button type="button" onClick={close} className="mt-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-accent">
              Continue shopping
            </button>
          </div>
        ) : activeStep === "checkout" ? (
          <div className="flex-1 overflow-y-auto p-5">
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <strong>Demo checkout.</strong> No real payment — we only ask for a name and email to
              show the order confirmation. Never enter card details here.
            </p>
            <label className="mt-4 block">
              <span className="text-xs font-medium text-ink/65">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent" />
            </label>
            <label className="mt-3 block">
              <span className="text-xs font-medium text-ink/65">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent" />
            </label>
            {formError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{formError}</p>}
            <div className="mt-4 rounded-2xl bg-cream p-4 text-sm ring-1 ring-ink/10">
              <p className="flex justify-between"><span className="text-ink/65">Items ({count})</span><span className="font-semibold text-ink">{formatPrice(subtotal)}</span></p>
              <p className="mt-1 flex justify-between"><span className="text-ink/65">Shipping (demo)</span><span className="font-semibold text-ink">{shipping === 0 ? "Free" : formatPrice(shipping)}</span></p>
              <p className="mt-2 flex justify-between border-t border-ink/10 pt-2 text-base"><span className="font-semibold text-ink">Total</span><span className="font-bold text-ink">{formatPrice(total)}</span></p>
            </div>
            <button type="button" onClick={placeDemoOrder} className="mt-4 w-full rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent">
              Place demo order — {formatPrice(total)}
            </button>
            <button type="button" onClick={() => setStep("cart")} className="mt-2 w-full rounded-full px-6 py-2 text-sm font-medium text-ink/70 hover:text-ink">
              ← Back to cart
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-sm text-ink/65">Your cart is empty. Try something on first — then add it here.</p>
            <Link href="/shop" onClick={close} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-accent">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            {/* Free-shipping progress (goal-gradient): the cart shows exactly
                how far the order is from free shipping. */}
            <div className="border-b border-ink/10 px-5 py-3">
              {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                <p className="text-xs font-semibold text-emerald-700">
                  ✓ You&apos;ve unlocked FREE shipping (demo)
                </p>
              ) : (
                <p className="text-xs font-medium text-ink/70">
                  Add <strong className="text-ink">{formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}</strong> more
                  for FREE shipping (demo)
                </p>
              )}
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10"
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progress to free shipping"
              >
                <div
                  className={`h-full rounded-full transition-all ${subtotal >= FREE_SHIPPING_THRESHOLD ? "bg-emerald-600" : "bg-accent"}`}
                  style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                />
              </div>
            </div>
            <ul className="flex-1 space-y-4 overflow-y-auto p-5">
              {lines.map((l) => (
                <li key={`${l.productId}-${l.size}`} className="flex gap-3">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-ink/10">
                    <SafeImage src={l.product.image} alt={l.product.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${l.product.id}`} onClick={close} className="block truncate text-sm font-semibold text-ink hover:text-accent">
                      {l.product.name}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink/65">
                      <label className="flex items-center gap-1">
                        Size
                        <select
                          value={l.size}
                          onChange={(e) => setSize(l.productId, l.size, e.target.value)}
                          aria-label={`Change size for ${l.product.name}`}
                          className="rounded-lg border border-ink/15 bg-white px-1.5 py-0.5 text-xs font-semibold text-ink outline-none focus:border-accent"
                        >
                          {l.product.sizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                      <span>· {formatPrice(l.product.price)} each</span>
                    </p>
                    <CartShopLinks productId={l.product.id} onNavigate={close} />
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.productId, l.size, l.qty - 1)} className="h-7 w-7 rounded-full ring-1 ring-ink/20 text-sm hover:ring-ink">−</button>
                      <span className="min-w-5 text-center text-sm font-semibold">{l.qty}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => setQty(l.productId, l.size, l.qty + 1)} className="h-7 w-7 rounded-full ring-1 ring-ink/20 text-sm hover:ring-ink">+</button>
                      <button type="button" onClick={() => handleRemove(l)} className="ml-2 text-xs font-medium text-red-700 hover:underline">
                        Remove
                      </button>
                      <button type="button" onClick={() => saveForLater(l)} className="text-xs font-medium text-ink/65 hover:text-accent hover:underline">
                        Save for later
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-ink">{formatPrice(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
            {removed && (
              <div className="flex items-center justify-between gap-3 border-t border-ink/10 bg-cream px-5 py-3 text-sm">
                <p className="text-ink/70">
                  Removed <strong className="text-ink">{removed.name}</strong> (Size {removed.size})
                </p>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="shrink-0 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white hover:bg-accent"
                >
                  Undo
                </button>
              </div>
            )}
            <div className="border-t border-ink/10 p-5">
              {upsell.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink/65">
                    Complete the look
                  </p>
                  <ul className="mt-2 space-y-2">
                    {upsell.map((u) => (
                      <li key={u.id} className="flex items-center gap-3 rounded-2xl bg-cream p-2 ring-1 ring-ink/10">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10">
                          <SafeImage src={u.image} alt={u.name} fill sizes="40px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${u.id}`}
                            onClick={close}
                            className="block truncate text-xs font-semibold text-ink hover:text-accent"
                          >
                            {u.name}
                          </Link>
                          <p className="text-xs text-ink/65">{formatPrice(u.price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addItem(u.product)}
                          className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent"
                        >
                          Add — {formatPrice(u.price)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="flex justify-between text-sm"><span className="text-ink/65">Subtotal</span><span className="font-bold text-lg text-ink">{formatPrice(subtotal)}</span></p>
              <p className="mt-1 flex justify-between text-sm"><span className="text-ink/65">Shipping (demo)</span><span className="font-semibold text-ink">{shipping === 0 ? "Free" : formatPrice(shipping)}</span></p>
              <p className="mt-1 flex justify-between border-t border-ink/10 pt-2 text-base"><span className="font-semibold text-ink">Total</span><span className="font-bold text-lg text-ink">{formatPrice(total)}</span></p>
              <p className="mt-1 text-xs text-ink/65">Demo checkout — no payment, no card, nothing shipped.</p>
              <button type="button" onClick={startCheckout} className="mt-3 w-full rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent">
                Checkout (demo) — {formatPrice(total)}
              </button>
              <button type="button" onClick={clear} className="mt-2 w-full rounded-full px-6 py-2 text-xs font-medium text-ink/65 hover:text-ink">
                Clear cart
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
