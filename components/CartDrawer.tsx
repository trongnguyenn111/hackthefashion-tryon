"use client";

import { useCallback, useEffect, useState } from "react";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { useCart } from "@/lib/cart";

/**
 * Cart drawer + demo checkout. No payment is taken: checkout is a demo
 * form (name + email only — never a card) that returns a demo order number.
 */
export default function CartDrawer() {
  const { lines, count, subtotal, isOpen, closeCart, removeItem, setQty, clear } = useCart();
  const [step, setStep] = useState<"cart" | "checkout" | "done">("cart");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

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
          <button type="button" onClick={close} aria-label="Close cart" className="rounded-full px-3 py-1 text-xl text-ink/60 hover:bg-ink/5 hover:text-ink">
            ×
          </button>
        </div>

        {activeStep === "done" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-4xl" aria-hidden="true">✓</p>
            <p className="text-lg font-bold text-ink">Thank you, {name.trim()}!</p>
            <p className="text-sm text-ink/60">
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
              <span className="text-xs font-medium text-ink/60">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent" />
            </label>
            <label className="mt-3 block">
              <span className="text-xs font-medium text-ink/60">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent" />
            </label>
            {formError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{formError}</p>}
            <div className="mt-4 rounded-2xl bg-cream p-4 text-sm ring-1 ring-ink/10">
              <p className="flex justify-between"><span className="text-ink/60">Items ({count})</span><span className="font-semibold text-ink">${subtotal}</span></p>
              <p className="mt-1 flex justify-between"><span className="text-ink/60">Shipping (demo)</span><span className="font-semibold text-ink">Free</span></p>
              <p className="mt-2 flex justify-between border-t border-ink/10 pt-2 text-base"><span className="font-semibold text-ink">Total</span><span className="font-bold text-ink">${subtotal}</span></p>
            </div>
            <button type="button" onClick={placeDemoOrder} className="mt-4 w-full rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent">
              Place demo order — ${subtotal}
            </button>
            <button type="button" onClick={() => setStep("cart")} className="mt-2 w-full rounded-full px-6 py-2 text-sm font-medium text-ink/70 hover:text-ink">
              ← Back to cart
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-sm text-ink/60">Your cart is empty. Try something on first — then add it here.</p>
            <Link href="/shop" onClick={close} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-accent">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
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
                    <p className="text-xs text-ink/55">Size {l.size} · ${l.product.price} each</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.productId, l.size, l.qty - 1)} className="h-7 w-7 rounded-full ring-1 ring-ink/20 text-sm hover:ring-ink">−</button>
                      <span className="min-w-5 text-center text-sm font-semibold">{l.qty}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => setQty(l.productId, l.size, l.qty + 1)} className="h-7 w-7 rounded-full ring-1 ring-ink/20 text-sm hover:ring-ink">+</button>
                      <button type="button" onClick={() => removeItem(l.productId, l.size)} className="ml-2 text-xs font-medium text-red-700 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-ink">${l.lineTotal}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink/10 p-5">
              <p className="flex justify-between text-sm"><span className="text-ink/60">Subtotal</span><span className="font-bold text-lg text-ink">${subtotal}</span></p>
              <p className="mt-1 text-xs text-ink/45">Demo checkout — no payment, no card, nothing shipped.</p>
              <button type="button" onClick={startCheckout} className="mt-3 w-full rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent">
                Checkout (demo) — ${subtotal}
              </button>
              <button type="button" onClick={clear} className="mt-2 w-full rounded-full px-6 py-2 text-xs font-medium text-ink/60 hover:text-ink">
                Clear cart
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
