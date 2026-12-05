"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SafeImage from "@/components/SafeImage";
import ProductCard from "@/components/ProductCard";
import { getProduct, type Product } from "@/lib/products";
import { useWishlist } from "@/lib/wishlist";

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to a hidden textarea + execCommand("copy").
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function WishlistInner() {
  const { products, count, clear, addMany } = useWishlist();
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawIds = searchParams.get("ids");

  const [savedQuery, setSavedQuery] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const sharedProducts = useMemo(() => {
    if (rawIds === null) return null;
    const uniqueIds = Array.from(
      new Set(
        rawIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    );
    return uniqueIds
      .map((id) => getProduct(id))
      .filter((p): p is Product => Boolean(p));
  }, [rawIds]);

  const isSharedView =
    sharedProducts !== null && sharedProducts.length > 0 && savedQuery !== rawIds;

  async function handleShare() {
    const url = `${window.location.origin}/wishlist?ids=${products.map((p) => p.id).join(",")}`;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleSaveAll() {
    if (!sharedProducts) return;
    addMany(sharedProducts.map((p) => p.id));
    setSavedQuery(rawIds);
    router.replace("/wishlist", { scroll: false });
  }

  const displayProducts = isSharedView ? sharedProducts : products;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {isSharedView ? (
          <>
            Shared wishlist <span className="text-accent">({sharedProducts.length})</span>
          </>
        ) : (
          <>
            Your wishlist {count > 0 && <span className="text-accent">({count})</span>}
          </>
        )}
      </h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Pieces you saved while browsing. Try each one on yourself before you decide — your wishlist
        lives in this browser, no account needed.
      </p>

      {isSharedView && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:px-6">
          <p className="text-sm font-medium text-ink">
            This is a shared wishlist — these pieces were saved by someone else.
          </p>
          <button
            type="button"
            onClick={handleSaveAll}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
          >
            Save all to my wishlist
          </button>
        </div>
      )}

      {!isSharedView && count === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-10 text-center ring-1 ring-ink/10">
          <p className="font-display text-2xl font-semibold text-ink">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/60">
            Tap the heart on any product to save it here. Saved pieces stay in this browser so you
            can come back and try them on later.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent"
          >
            Browse the shop →
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {displayProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent"
            >
              Keep browsing
            </Link>
            {!isSharedView && count > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleShare}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-accent hover:text-accent"
                >
                  {copied ? "✓ Link copied" : "Share wishlist"}
                </button>
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-full px-6 py-3 text-sm font-medium text-ink/70 ring-1 ring-ink/20 hover:ring-ink"
                >
                  Clear wishlist
                </button>
              </>
            )}
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-3xl bg-white p-5 ring-1 ring-ink/10">
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-ink/10">
              <SafeImage
                src={displayProducts[0].image}
                alt={displayProducts[0].name}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <p className="text-sm leading-relaxed text-ink/70">
              <strong className="text-ink">Tip:</strong> open any saved piece and try it on with your
              photo — the fitting room is on every product page, and it remembers your photo while
              you browse.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense fallback={null}>
      <WishlistInner />
    </Suspense>
  );
}
