"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SafeImage from "@/components/SafeImage";
import ProductCard from "@/components/ProductCard";
import { resolveProductSource } from "@/lib/productSource";
import { useWishlist } from "@/lib/wishlist";
import { decodeWishlistShare, encodeWishlistShareUrl } from "@/lib/wishlistShare";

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

/**
 * Per-piece shop links (TryOn r7): the internal shop page for every real
 * catalogue piece, plus the verified original listing only where the
 * catalogue carries a `shopUrl` — otherwise "Original listing unavailable",
 * never a guessed URL.
 */
function ShopLinks({ productId }: { productId: string }) {
  const source = resolveProductSource(productId);
  if (!source.product || !source.productHref) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 pt-2 text-sm font-semibold">
      <Link href={source.productHref} className="text-ink underline-offset-4 hover:text-accent hover:underline">
        View in shop →
      </Link>
      {source.originalListingUrl ? (
        <a
          href={source.originalListingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink/70 underline-offset-4 hover:text-accent hover:underline"
        >
          Original listing ↗
        </a>
      ) : (
        <span className="font-medium text-ink/65">Original listing unavailable</span>
      )}
    </div>
  );
}

function WishlistInner() {
  const { products, count, clear, addMany } = useWishlist();
  const searchParams = useSearchParams();
  const router = useRouter();
  // Accept repeated ?ids= params as well as one comma-separated value.
  const rawIds = searchParams.has("ids") ? searchParams.getAll("ids").join(",") : null;

  const [savedQuery, setSavedQuery] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Opening a share link restores the list from the encoded productIds.
  // Ids that no longer resolve stay visible as unavailable (r7) instead of
  // silently dropping out — including when *every* id is unavailable.
  const shared = useMemo(
    () => (rawIds === null ? null : decodeWishlistShare(rawIds)),
    [rawIds],
  );
  const isSharedView = shared !== null && savedQuery !== rawIds;
  const sharedProducts = shared?.available.flatMap((e) => (e.product ? [e.product] : [])) ?? [];

  async function handleShare() {
    // Only real catalogue productIds are encoded — no name, email, cart
    // sizes/quantities, or photos ever enter the link.
    const url = encodeWishlistShareUrl(
      window.location.origin,
      products.map((p) => p.id),
    );
    setShareUrl(url);
    const ok = await copyToClipboard(url);
    setCopyFailed(!ok);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleSaveAll() {
    if (!shared || shared.available.length === 0) return;
    addMany(shared.available.map((e) => e.id));
    setSavedQuery(rawIds);
    router.replace("/wishlist", { scroll: false });
  }

  const displayProducts = isSharedView ? sharedProducts : products;
  const unavailable = isSharedView ? (shared?.unavailable ?? []) : [];
  const showEmptyOwn = !isSharedView && count === 0;
  const showEmptyShared = isSharedView && shared !== null && shared.entries.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {isSharedView ? (
          <>
            Shared wishlist{" "}
            <span className="text-accent">({shared?.available.length ?? 0})</span>
          </>
        ) : (
          <>
            Your wishlist {count > 0 && <span className="text-accent">({count})</span>}
          </>
        )}
      </h1>
      <p className="mt-2 max-w-2xl text-ink/65">
        Pieces you saved while browsing. Try each one on yourself before you decide — your wishlist
        lives in this browser, no account needed.
      </p>

      {isSharedView && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink/10 sm:px-6">
          <p className="text-sm font-medium text-ink">
            This is a shared wishlist — these pieces were saved by someone else.
            {unavailable.length > 0 && (
              <>
                {" "}
                {unavailable.length} {unavailable.length === 1 ? "piece is" : "pieces are"} no
                longer in the catalogue and marked unavailable below.
              </>
            )}
            {shared !== null && shared.truncatedCount > 0 && (
              <> {shared.truncatedCount} extra id(s) in the link were ignored (list cap).</>
            )}
          </p>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={sharedProducts.length === 0}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            Save all to my wishlist
          </button>
        </div>
      )}

      {showEmptyOwn || showEmptyShared ? (
        <div className="mt-10 rounded-[2rem] bg-white p-10 text-center ring-1 ring-ink/10">
          <p className="font-display text-2xl font-semibold text-ink">
            {showEmptyShared ? "This shared link has no pieces" : "Nothing saved yet"}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/65">
            {showEmptyShared
              ? "The link carried no product ids, so there is nothing to restore. Ask for a fresh share link, or browse the shop."
              : "Tap the heart on any product to save it here. Saved pieces stay in this browser so you can come back and try them on later."}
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
              <div key={p.id}>
                <ProductCard product={p} />
                <ShopLinks productId={p.id} />
              </div>
            ))}
            {unavailable.map((entry) => (
              <article
                key={entry.id}
                aria-label={`Unavailable piece ${entry.id}`}
                className="flex min-h-48 flex-col justify-center rounded-3xl border-2 border-dashed border-ink/20 bg-cream p-5 text-center"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-ink/65">
                  Unavailable
                </p>
                <p className="mt-2 text-sm font-semibold text-ink">
                  No longer in the catalogue
                </p>
                <p className="mt-1 break-all font-mono text-xs text-ink/65">{entry.id}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink/65">
                  This piece was in the shared link but cannot be restored or shopped anymore.
                </p>
              </article>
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
          {!isSharedView && shareUrl && (
            <div className="mt-4 rounded-3xl bg-white p-5 ring-1 ring-ink/10">
              <label htmlFor="wishlist-share-link" className="text-sm font-semibold text-ink">
                {copyFailed
                  ? "Copying failed — copy this link manually:"
                  : "Share link (product ids only — no name, email, sizes, or photos):"}
              </label>
              <input
                id="wishlist-share-link"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-2 w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </div>
          )}
          {displayProducts.length > 0 && (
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
          )}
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
