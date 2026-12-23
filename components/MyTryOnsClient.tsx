"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import type { ComparePane } from "@/components/TryOnCompareModal";

// Comparison modal: split out of the initial bundle, mounted on first
// open and kept mounted so its view state persists (TryOn r14).
const TryOnCompareModal = dynamic(
  () => import("@/components/TryOnCompareModal"),
  { ssr: false },
);
import {
  MAX_TRYON_HISTORY,
  formatExpiryStatus,
  getDisplayImageSrc,
  getDownloadableSrc,
  isLiveResultExpired,
  useTryOnHistory,
  type TryOnHistoryItem,
} from "@/lib/tryOnHistory";
import { shareTryOnResult } from "@/lib/shareTryOn";
import { shareTryOnCard } from "@/lib/shareCard";
import { formatPrice } from "@/lib/formatPrice";
import { useModalA11y } from "@/lib/useModalA11y";
import ProductSource from "@/components/ProductSource";
import {
  AI_VISUALIZATION_DISCLAIMER,
  resolveProductSource,
  visualizationDisclaimer,
} from "@/lib/productSource";
import {
  outfitPiecesTotal,
  resolveOutfitPieces,
  OUTFIT_BADGE,
  OUTFIT_DISCLAIMER,
  type OutfitPiece,
} from "@/lib/outfitBuilder";

type ModeFilter = "all" | "live" | "mock";

function formatTimestamp(ms: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function downloadFileName(item: TryOnHistoryItem): string {
  const slug = item.productName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const prefix = item.outfit
    ? "simulated-outfit-board"
    : item.mode === "mock"
      ? "simulated-tryon"
      : "ai-tryon";
  return `${prefix}-${slug || "look"}.jpg`;
}

function modeBadgeFor(item: TryOnHistoryItem): { text: string; className: string } {
  if (item.outfit) return { text: OUTFIT_BADGE, className: "bg-amber-400 text-amber-950" };
  return item.mode === "live"
    ? { text: "AI-GENERATED", className: "bg-emerald-700 text-white" }
    : { text: "SIMULATED — NOT AI", className: "bg-amber-400 text-amber-950" };
}

/** Per-piece shop rows for a simulated outfit board (Top + Bottom). */
function OutfitPieceRows({ pieces }: { pieces: OutfitPiece[] }) {
  return (
    <ul className="mt-1.5 space-y-1.5">
      {pieces.map((piece) => (
        <li key={piece.role} className="text-xs leading-relaxed text-ink/65">
          <span className="font-bold uppercase tracking-wide text-ink/70">{piece.role}:</span>{" "}
          {piece.source.productHref ? (
            <Link
              href={piece.source.productHref}
              className="font-semibold text-ink underline-offset-2 hover:text-accent hover:underline"
            >
              {piece.source.name}
            </Link>
          ) : (
            <span className="font-semibold text-ink">{piece.source.name}</span>
          )}
          {piece.product && (
            <span>
              {" "}
              · {formatPrice(piece.product.price)} · {piece.product.brand}
            </span>
          )}
          <ProductSource source={piece.source} className="block" />
        </li>
      ))}
    </ul>
  );
}

function toComparePane(item: TryOnHistoryItem, label: string, now: number): ComparePane {
  const src = getDisplayImageSrc(item, now);
  const expiry = formatExpiryStatus(item, now);
  // Compare-to-shop: resolve the stable productId against the real
  // catalogue. Name/price come from the catalogue when it resolves; the
  // original-listing link exists only where the catalogue carries a
  // verified shopUrl — otherwise the pane shows "Source unavailable".
  const source = resolveProductSource(item.productId, item.productName);
  const outfitPieces = resolveOutfitPieces(item.outfit);
  if (outfitPieces) {
    // Simulated outfit board: both pieces keep their own shop row; the pane
    // never collapses to a single garment or a single listing link.
    const total = outfitPiecesTotal(outfitPieces) ?? item.productPrice;
    return {
      label,
      title: item.productName,
      subtitle: `${total !== null ? `${formatPrice(total)} total · ` : ""}${formatTimestamp(item.createdAt)}`,
      imageSrc: src,
      imageAlt: `Simulated outfit board (not AI, nobody wearing it): ${item.productName}`,
      fallbackText: "No composite thumbnail was saved for this outfit board.",
      badge: modeBadgeFor(item),
      statusNote: expiry.label,
      productHref: null,
      source: null,
      sources: outfitPieces.map((piece) => ({
        name: `${piece.role}: ${piece.source.name}`,
        originalListingUrl: piece.source.originalListingUrl,
      })),
    };
  }
  const price = source.product ? source.product.price : item.productPrice;
  const pricePart = price !== null ? formatPrice(price) : "Custom garment";
  return {
    label,
    title: source.name,
    subtitle: `${pricePart} · ${formatTimestamp(item.createdAt)}`,
    imageSrc: src,
    imageAlt:
      item.mode === "live"
        ? `AI-generated try-on of ${source.name}`
        : `Simulated preview of ${source.name} (not a real AI try-on)`,
    fallbackText: expiry.expired
      ? "The 24-hour live link has expired and no local thumbnail was cached."
      : "No preview thumbnail was saved for this try-on.",
    badge: modeBadgeFor(item),
    statusNote: expiry.label,
    productHref: source.productHref,
    source,
  };
}

export default function MyTryOnsClient() {
  const { items, count, hydrated, storageNotice, dismissStorageNotice, removeEntry, clearAll } =
    useTryOnHistory();

  const [filter, setFilter] = useState<ModeFilter>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareMounted, setCompareMounted] = useState(false);
  if (compareOpen && !compareMounted) setCompareMounted(true);
  const [enlargedId, setEnlargedId] = useState<string | null>(null);
  const [showGarmentCompare, setShowGarmentCompare] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<Record<string, string>>({});
  const [shareCardBusyId, setShareCardBusyId] = useState<string | null>(null);
  // Client-only clock (never evaluated during SSR) for honest 24h expiry labels.
  const [now, setNow] = useState<number | null>(null);

  const lightboxTitleId = useId();
  const lightboxDialogRef = useRef<HTMLDivElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const shareTimersRef = useRef<Map<string, number>>(new Map());
  const closeLightbox = useCallback(() => setEnlargedId(null), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const timers = shareTimersRef.current;
    return () => {
      for (const t of timers.values()) window.clearTimeout(t);
      timers.clear();
    };
  }, []);

  // Reset transient modals/confirm states when Next.js 16 <Activity> hides this route.
  useLayoutEffect(() => {
    return () => {
      setCompareOpen(false);
      setEnlargedId(null);
      setConfirmClear(false);
    };
  }, []);

  const ready = hydrated && now !== null;
  const currentNow = now ?? 0;

  const liveCount = useMemo(() => items.filter((i) => i.mode === "live").length, [items]);
  const mockCount = useMemo(() => items.filter((i) => i.mode === "mock").length, [items]);

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.mode === filter);
  }, [items, filter]);

  // Keep selection valid even if items are deleted or cleared.
  const validSelectedItems = useMemo(() => {
    const byId = new Map(items.map((i) => [i.id, i]));
    return selectedIds
      .map((id) => byId.get(id))
      .filter((x): x is TryOnHistoryItem => Boolean(x))
      .slice(0, 2);
  }, [items, selectedIds]);

  const validSelectedIdSet = useMemo(
    () => new Set(validSelectedItems.map((i) => i.id)),
    [validSelectedItems],
  );

  const enlargedItem = useMemo(
    () => (enlargedId ? items.find((i) => i.id === enlargedId) ?? null : null),
    [items, enlargedId],
  );

  // Lightbox focus trap, background inert/aria-hidden, Escape close, scroll lock, and focus restore.
  useModalA11y({
    open: Boolean(enlargedItem && ready),
    containerRef: lightboxDialogRef,
    initialFocusRef: lightboxCloseRef,
    onClose: closeLightbox,
  });

  function toggleCompareSelect(id: string) {
    setSelectedIds((prev) => {
      const existing = prev.filter((x) => items.some((item) => item.id === x));
      if (existing.includes(id)) {
        return existing.filter((x) => x !== id);
      }
      if (existing.length >= 2) {
        // Keep the most recent selection and replace the older one for frictionless switching.
        return [existing[1], id];
      }
      return [...existing, id];
    });
  }

  function compareLatestTwo() {
    const source = filteredItems.length >= 2 ? filteredItems : items;
    if (source.length < 2) return;
    setSelectedIds([source[0].id, source[1].id]);
    setCompareOpen(true);
  }

  function handleDelete(id: string) {
    removeEntry(id);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    if (enlargedId === id) setEnlargedId(null);
  }

  function handleConfirmClearAll() {
    clearAll();
    setSelectedIds([]);
    setCompareOpen(false);
    setEnlargedId(null);
    setConfirmClear(false);
  }

  function showShareFeedback(itemId: string, message: string) {
    if (!message) return;
    setShareFeedback((prev) => ({ ...prev, [itemId]: message }));
    const existingTimer = shareTimersRef.current.get(itemId);
    if (existingTimer) window.clearTimeout(existingTimer);
    const timer = window.setTimeout(() => {
      setShareFeedback((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
      shareTimersRef.current.delete(itemId);
    }, 3500);
    shareTimersRef.current.set(itemId, timer);
  }

  async function handleShare(item: TryOnHistoryItem) {
    const expired = currentNow > 0 ? isLiveResultExpired(item, currentNow) : isLiveResultExpired(item);
    const shareSource = resolveProductSource(item.productId, item.productName);
    const outcome = await shareTryOnResult({
      mode: item.mode,
      productName: shareSource.name,
      productId: shareSource.product ? item.productId : null,
      liveResultUrl: item.resultUrl,
      expired,
    });
    if (outcome.status === "cancelled") return;
    showShareFeedback(item.id, outcome.message);
  }

  // Share card (r3): PNG drawn on-device from the saved derived result
  // thumbnail + catalogue name/price/shop link, honestly labelled
  // AI-GENERATED or SIMULATED — NOT AI. The original photo is never an
  // input. Web Share with files when supported, PNG download otherwise.
  // Works after the live 24h link expires, as long as a thumbnail was saved.
  async function handleShareCard(item: TryOnHistoryItem) {
    if (item.outfit) {
      // Share cards are single-garment cards; an outfit board would be
      // misrepresented as one piece, so say so instead of making one.
      showShareFeedback(
        item.id,
        "Share cards are for single-garment try-ons — this simulated outfit board keeps both pieces and their shop links here in My Try-Ons.",
      );
      return;
    }
    if (shareCardBusyId) return;
    setShareCardBusyId(item.id);
    try {
      const outcome = await shareTryOnCard({
        mode: item.mode,
        productId: item.productId,
        recordedName: item.productName,
        thumbnailDataUrl: item.thumbnailDataUrl,
      });
      if (outcome.status !== "cancelled") {
        showShareFeedback(item.id, outcome.message);
      }
    } finally {
      setShareCardBusyId(null);
    }
  }

  const comparePair =
    validSelectedItems.length === 2
      ? ([validSelectedItems[0], validSelectedItems[1]] as const)
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Local device history
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            My Try-Ons{" "}
            {hydrated && count > 0 && <span className="text-accent">({count})</span>}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/65 sm:text-base">
            Review your recent virtual try-ons and simulated outfit boards, enlarge details,
            download, share a result link or a share card, and compare any two looks side by side.
          </p>
          <p className="mt-1.5 text-xs font-medium text-ink/65">
            {AI_VISUALIZATION_DISCLAIMER} Simulated previews are labelled SIMULATED — NOT AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/#studio"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
          >
            + New try-on
          </Link>
          <Link
            href="/outfit-builder"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-accent hover:text-accent active:scale-[0.98]"
          >
            Build outfit (simulated)
          </Link>
          {hydrated && items.length >= 2 && (
            <button
              type="button"
              onClick={compareLatestTwo}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-accent hover:text-accent active:scale-[0.98]"
            >
              Compare latest 2
            </button>
          )}
        </div>
      </div>

      {/* Privacy & local storage transparency bar */}
      <section
        aria-label="Privacy and device storage notice"
        className="mt-6 rounded-3xl bg-white p-4 ring-1 ring-ink/10 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold text-ink">
              History stored on this device — no account or database
            </p>
            <p className="text-xs leading-relaxed text-ink/65 sm:text-sm">
              Your try-on history (up to {MAX_TRYON_HISTORY} items, including compact derived
              preview thumbnails of finished results) stays in this browser&apos;s{" "}
              <code className="rounded bg-cream px-1 py-0.5 font-mono text-[11px] text-ink">
                localStorage
              </code>{" "}
              on this device — we do not store your history in an account or database. Your original
              raw uploaded photo is never saved in history or shared — share cards are drawn on this
              device from the saved result thumbnail only, with the catalogue name, price and shop
              link. Live AI result images are
              hosted by Clothsy (up to 24 hours; links may expire sooner) and loaded through this
              app&apos;s server image optimizer when viewed; simulated previews and outfit boards
              are clearly labelled <strong>SIMULATED — NOT AI</strong> (an outfit board is two
              catalogue photos — nobody is wearing the outfit).
            </p>
          </div>

          {hydrated && count > 0 && (
            <div className="shrink-0">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-50 hover:ring-red-300 sm:text-sm"
                >
                  Clear all history
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm clearing try-on history">
                  <button
                    type="button"
                    onClick={handleConfirmClearAll}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-red-600 px-4 text-xs font-semibold text-white transition hover:bg-red-700 sm:text-sm"
                  >
                    Confirm delete all ({count})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-cream px-4 text-xs font-semibold text-ink ring-1 ring-ink/15 transition hover:ring-ink sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Quota / storage warning if triggered */}
      {storageNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-950 ring-1 ring-amber-200 sm:text-sm"
        >
          <p className="min-w-0 flex-1">{storageNotice}</p>
          <button
            type="button"
            onClick={dismissStorageNotice}
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main content */}
      {!ready ? (
        <div className="mt-8 rounded-[2rem] bg-white p-8 text-center ring-1 ring-ink/10 sm:p-10">
          <p className="text-sm font-medium text-ink/65">
            Loading try-ons saved on this device…
          </p>
          <p className="mt-2 text-xs text-ink/65">
            Nothing here yet? Head to the{" "}
            <Link href="/#studio" className="font-semibold text-accent underline">
              fitting room
            </Link>{" "}
            to try on your first piece.
          </p>
        </div>
      ) : count === 0 ? (
        /* Empty state */
        <section
          aria-label="Empty try-on history"
          className="mt-8 rounded-[2rem] bg-white p-8 text-center ring-1 ring-ink/10 sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream text-ink/65 ring-1 ring-ink/10">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 8.5a2.5 2.5 0 1 1 2.5-2.5" />
              <path d="M12 8.5V10" />
              <path d="M12 10 4.2 16.8A1.6 1.6 0 0 0 5.4 19.5h13.2a1.6 1.6 0 0 0 1.2-2.7L12 10Z" />
            </svg>
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
            No try-ons saved yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            Every time you complete a virtual try-on — live AI or demo simulated preview — it will
            appear right here so you can compare outfits side by side, download, or share the link.
          </p>
          <ol className="mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-2 text-xs font-medium text-ink/70">
            <li className="rounded-full bg-cream px-3 py-1.5 ring-1 ring-ink/10">
              1 · Pick a sample or upload your photo
            </li>
            <li aria-hidden="true" className="text-ink/65">
              →
            </li>
            <li className="rounded-full bg-cream px-3 py-1.5 ring-1 ring-ink/10">
              2 · Try on any garment
            </li>
            <li aria-hidden="true" className="text-ink/65">
              →
            </li>
            <li className="rounded-full bg-cream px-3 py-1.5 ring-1 ring-ink/10">
              3 · Review &amp; compare here
            </li>
          </ol>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#studio"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
            >
              Try your first piece →
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
            >
              Browse the shop
            </Link>
            <Link
              href="/outfit-builder"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
            >
              Build a simulated outfit
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* Filter + selection hint bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter try-ons by mode">
              {(
                [
                  { id: "all" as const, label: `All (${count})` },
                  { id: "live" as const, label: `AI-generated (${liveCount})` },
                  { id: "mock" as const, label: `Simulated (${mockCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                    filter === tab.id
                      ? "bg-ink text-white"
                      : "bg-white text-ink ring-1 ring-ink/15 hover:ring-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink/65 sm:text-sm" aria-live="polite">
              Tip: tap <strong>Compare</strong> on any two cards to view them side by side.
            </p>
          </div>

          {filteredItems.length === 0 ? (
            <div className="mt-6 rounded-3xl bg-white p-8 text-center ring-1 ring-ink/10">
              <p className="text-sm text-ink/65">
                No {filter === "live" ? "AI-generated" : "simulated"} try-ons in your history yet.
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-accent"
              >
                Show all ({count})
              </button>
            </div>
          ) : (
            /* Result grid — 1 col at 390px for generous >=44px controls, 2 col sm, 3 col lg */
            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const displaySrc = getDisplayImageSrc(item, currentNow);
                const downloadSrc = getDownloadableSrc(item, currentNow);
                const expiry = formatExpiryStatus(item, currentNow);
                const liveLinkUnavailable =
                  item.mode === "live" && (expiry.expired || !item.resultUrl);
                const badge = modeBadgeFor(item);
                const source = resolveProductSource(item.productId, item.productName);
                const outfitPieces = resolveOutfitPieces(item.outfit);
                const outfitTotal = outfitPieces
                  ? (outfitPiecesTotal(outfitPieces) ?? item.productPrice)
                  : null;
                const displayPrice = source.product ? source.product.price : item.productPrice;
                const displayBrand = source.product ? source.product.brand : item.productBrand;
                const selectedIdx = validSelectedItems.findIndex((s) => s.id === item.id);
                const isSelected = validSelectedIdSet.has(item.id);
                const feedback = shareFeedback[item.id];
                const shareCardBusy = shareCardBusyId === item.id;

                return (
                  <li
                    key={item.id}
                    className={`flex flex-col overflow-hidden rounded-3xl bg-white transition ${
                      isSelected
                        ? "ring-2 ring-accent shadow-[0_18px_45px_-25px_rgba(194,65,12,0.45)]"
                        : "ring-1 ring-ink/10 hover:shadow-[0_18px_45px_-28px_rgba(28,25,23,0.4)]"
                    }`}
                  >
                    {/* Image / Enlarge trigger */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowGarmentCompare(false);
                        setEnlargedId(item.id);
                      }}
                      aria-label={
                        outfitPieces
                          ? `Enlarge simulated outfit board: ${item.productName}`
                          : `Enlarge try-on result for ${item.productName}`
                      }
                      className="group relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-cream text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                    >
                      {displaySrc ? (
                        <SafeImage
                          src={displaySrc}
                          alt={
                            outfitPieces
                              ? `Simulated outfit board (not AI, nobody wearing it): ${item.productName}`
                              : item.mode === "live"
                                ? `AI-generated try-on of ${item.productName}`
                                : `Simulated preview of ${item.productName} (not a real AI try-on)`
                          }
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className={`object-contain bg-cream transition duration-500 group-hover:scale-[1.02] ${
                            expiry.expired ? "opacity-75" : ""
                          }`}
                        />
                      ) : outfitPieces ? (
                        <div className="flex h-full flex-col">
                          {outfitPieces.map((piece) => (
                            <div key={piece.role} className="relative flex-1 overflow-hidden bg-cream">
                              {piece.product ? (
                                <SafeImage
                                  src={piece.product.image}
                                  alt={`Catalogue photo of ${piece.role.toLowerCase()}: ${piece.source.name}`}
                                  fill
                                  sizes="(max-width: 640px) 100vw, 33vw"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center p-4 text-center text-xs text-ink/65">
                                  {piece.role} piece unavailable in the current catalogue
                                </div>
                              )}
                              <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                {piece.role}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                          {item.garmentImageUrl && (
                            <div className="relative h-28 w-20 overflow-hidden rounded-xl ring-1 ring-ink/10">
                              <SafeImage
                                src={item.garmentImageUrl}
                                alt={item.productName}
                                fill
                                sizes="80px"
                                className="object-cover opacity-80"
                              />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {expiry.expired
                                ? "Live link expired (24h)"
                                : "Preview thumbnail unavailable"}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-ink/65">
                              {expiry.expired
                                ? "Clothsy AI result links expire within 24 hours (and may expire sooner). Open the product to try it on again."
                                : "Try-on metadata was saved, but this browser could not cache a thumbnail."}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Mode badge */}
                      <span
                        className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${badge.className}`}
                      >
                        {badge.text}
                      </span>

                      {/* Selected order pill */}
                      {isSelected && (
                        <span className="absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                          Compare #{selectedIdx + 1}
                        </span>
                      )}

                      <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs transition group-hover:bg-ink">
                        Enlarge
                      </span>
                    </button>

                    {/* Details + Controls */}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {outfitPieces ? (
                            <>
                              <p className="line-clamp-2 text-sm font-semibold text-ink">
                                {item.productName}
                              </p>
                              <p className="mt-0.5 text-xs text-ink/65">
                                {outfitTotal !== null
                                  ? `${formatPrice(outfitTotal)} total · 2 catalogue pieces`
                                  : "2 catalogue pieces"}
                              </p>
                              <OutfitPieceRows pieces={outfitPieces} />
                              <p className="mt-1.5 text-[11px] font-medium text-ink/65">
                                {OUTFIT_DISCLAIMER}
                              </p>
                            </>
                          ) : (
                            <>
                              {source.productHref ? (
                                <Link
                                  href={source.productHref}
                                  className="line-clamp-2 text-sm font-semibold text-ink hover:text-accent"
                                >
                                  {source.name}
                                </Link>
                              ) : (
                                <p className="line-clamp-2 text-sm font-semibold text-ink">
                                  {source.name}
                                </p>
                              )}
                              <p className="mt-0.5 text-xs text-ink/65">
                                {displayPrice !== null
                                  ? `${formatPrice(displayPrice)}${displayBrand ? ` · ${displayBrand}` : ""}`
                                  : "Your uploaded garment"}
                              </p>
                              <ProductSource source={source} className="mt-1" />
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 space-y-1 text-xs">
                        <p className="text-ink/65">
                          <time dateTime={new Date(item.createdAt).toISOString()}>
                            {formatTimestamp(item.createdAt)}
                          </time>
                        </p>
                        <p
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            expiry.expired
                              ? "bg-red-50 text-red-800 ring-1 ring-red-200"
                              : expiry.expiringSoon
                                ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                                : item.mode === "live"
                                  ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200"
                                  : "bg-cream text-ink/70 ring-1 ring-ink/10"
                          }`}
                        >
                          {expiry.label}
                        </p>
                      </div>

                      {/* Share feedback */}
                      <div aria-live="polite" className="min-h-[1.25rem] pt-1.5">
                        {feedback && (
                          <p className="text-xs font-medium text-accent">{feedback}</p>
                        )}
                      </div>

                      {/* Action buttons — all >=44px touch targets */}
                      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={
                            isSelected
                              ? `Remove ${item.productName} from comparison`
                              : `Select ${item.productName} to compare`
                          }
                          onClick={() => toggleCompareSelect(item.id)}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            isSelected
                              ? "bg-accent text-white"
                              : "bg-cream text-ink ring-1 ring-ink/15 hover:ring-ink"
                          }`}
                        >
                          {isSelected ? `✓ Selected (#${selectedIdx + 1})` : "Compare"}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleShare(item)}
                          disabled={liveLinkUnavailable}
                          aria-label={`Share ${item.productName} try-on link`}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {liveLinkUnavailable ? "Link expired" : "Share link"}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleShareCard(item)}
                          disabled={shareCardBusy}
                          aria-label={`Share a PNG card for ${item.productName} (saved result thumbnail, catalogue price and shop link; original photo is never included)`}
                          className="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent/10 px-3 text-xs font-semibold text-accent ring-1 ring-accent/40 transition hover:bg-accent hover:text-white disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {shareCardBusy ? "Making card…" : "Share card (PNG)"}
                        </button>

                        {downloadSrc ? (
                          <a
                            href={downloadSrc}
                            download={downloadFileName(item)}
                            target={downloadSrc.startsWith("http") ? "_blank" : undefined}
                            rel={downloadSrc.startsWith("http") ? "noreferrer" : undefined}
                            aria-label={`Download try-on image of ${item.productName}`}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-3 text-xs font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            Download
                          </a>
                        ) : (
                          <Link
                            href={source.productHref ?? "/#studio"}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-3 text-xs font-semibold text-white transition hover:bg-accent"
                          >
                            Try again →
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete ${item.productName} from My Try-Ons`}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-50 hover:ring-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {/* Sticky Compare Bar when 1 or 2 history items are selected */}
      {validSelectedItems.length > 0 && (
        <div
          role="region"
          aria-label="Compare selected try-on results"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-ink text-white shadow-[0_-8px_30px_-12px_rgba(28,25,23,0.55)]"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:flex-nowrap sm:px-6 sm:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              <span className="shrink-0 text-xs font-bold text-white sm:text-sm">
                Compare ({validSelectedItems.length}/2)
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                {validSelectedItems.map((s, idx) => (
                  <span
                    key={s.id}
                    title={s.productName}
                    className="max-w-[7.5rem] truncate rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90 ring-1 ring-white/15 sm:max-w-[14rem]"
                  >
                    #{idx + 1} {s.productName}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={validSelectedItems.length < 2}
                onClick={() => setCompareOpen(true)}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                  validSelectedItems.length === 2
                    ? "bg-accent text-white hover:bg-white hover:text-ink"
                    : "cursor-not-allowed bg-white/15 text-white/50"
                }`}
              >
                {validSelectedItems.length === 2 ? "Compare 2 try-ons" : "Pick 1 more"}
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3.5 text-xs font-semibold text-white/85 ring-1 ring-white/25 transition hover:bg-white/10 hover:text-white sm:text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single-item Enlarge Lightbox (portaled to document.body for true inert background + focus trap) */}
      {enlargedItem && ready && typeof document !== "undefined" && (() => {
        const displaySrc = getDisplayImageSrc(enlargedItem, currentNow);
        const downloadSrc = getDownloadableSrc(enlargedItem, currentNow);
        const expiry = formatExpiryStatus(enlargedItem, currentNow);
        const liveLinkUnavailable =
          enlargedItem.mode === "live" && (expiry.expired || !enlargedItem.resultUrl);
        const badge = modeBadgeFor(enlargedItem);
        const enlargedSource = resolveProductSource(
          enlargedItem.productId,
          enlargedItem.productName,
        );
        const enlargedOutfitPieces = resolveOutfitPieces(enlargedItem.outfit);
        const canCompareGarment = Boolean(
          !enlargedOutfitPieces && enlargedItem.garmentImageUrl && displaySrc,
        );
        const feedback = shareFeedback[enlargedItem.id];

        return createPortal(
          <div
            ref={lightboxDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={lightboxTitleId}
            tabIndex={-1}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-2.5 backdrop-blur-xs outline-none sm:p-5"
            onClick={closeLightbox}
          >
            <div
              className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-ink/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-ink/10 bg-cream/70 px-4 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                  >
                    {badge.text}
                  </span>
                  <h2 id={lightboxTitleId} className="mt-1.5 font-display text-lg font-semibold text-ink sm:text-2xl">
                    {enlargedSource.name}
                  </h2>
                  {enlargedOutfitPieces ? (
                    <OutfitPieceRows pieces={enlargedOutfitPieces} />
                  ) : (
                    <ProductSource source={enlargedSource} className="mt-1" />
                  )}
                  <p className="mt-1 text-xs font-medium text-ink/65">
                    {enlargedOutfitPieces
                      ? OUTFIT_DISCLAIMER
                      : visualizationDisclaimer(enlargedItem.mode)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/65">
                    {formatTimestamp(enlargedItem.createdAt)} · {expiry.label}
                  </p>
                </div>
                <button
                  ref={lightboxCloseRef}
                  type="button"
                  onClick={() => setEnlargedId(null)}
                  aria-label="Close enlarged try-on"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-ink ring-1 ring-ink/15 transition hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  ×
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {canCompareGarment && showGarmentCompare ? (
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <figure className="overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
                      <div className="relative aspect-[3/4] w-full">
                        <SafeImage
                          src={enlargedItem.garmentImageUrl!}
                          alt={`Catalogue photo of ${enlargedItem.productName}`}
                          fill
                          sizes="(max-width: 640px) 46vw, 340px"
                          className="object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          Catalogue garment
                        </span>
                      </div>
                    </figure>
                    <figure className="overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
                      <div className="relative aspect-[3/4] w-full">
                        <SafeImage
                          src={displaySrc!}
                          alt={
                            enlargedItem.mode === "live"
                              ? `AI-generated try-on of ${enlargedItem.productName}`
                              : `Simulated preview of ${enlargedItem.productName} (not AI)`
                          }
                          fill
                          sizes="(max-width: 640px) 46vw, 340px"
                          className="object-contain bg-cream"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {enlargedItem.mode === "live" ? "AI try-on" : "Simulated preview"}
                        </span>
                      </div>
                    </figure>
                  </div>
                ) : (
                  <div className="mx-auto max-w-md overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
                    {displaySrc ? (
                      <div className="relative aspect-[3/4] w-full">
                        <SafeImage
                          src={displaySrc}
                          alt={
                            enlargedOutfitPieces
                              ? `Simulated outfit board (not AI, nobody wearing it): ${enlargedItem.productName}`
                              : enlargedItem.mode === "live"
                                ? `AI-generated try-on of ${enlargedItem.productName}`
                                : `Simulated preview of ${enlargedItem.productName} (not AI)`
                          }
                          fill
                          sizes="(max-width: 640px) 92vw, 448px"
                          className="object-contain bg-cream"
                        />
                      </div>
                    ) : enlargedOutfitPieces ? (
                      <div className="flex aspect-[3/4] flex-col">
                        {enlargedOutfitPieces.map((piece) => (
                          <div key={piece.role} className="relative flex-1 overflow-hidden bg-cream">
                            {piece.product ? (
                              <SafeImage
                                src={piece.product.image}
                                alt={`Catalogue photo of ${piece.role.toLowerCase()}: ${piece.source.name}`}
                                fill
                                sizes="(max-width: 640px) 92vw, 448px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center p-4 text-center text-xs text-ink/65">
                                {piece.role} piece unavailable in the current catalogue
                              </div>
                            )}
                            <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                              {piece.role}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex aspect-[3/4] flex-col items-center justify-center p-6 text-center">
                        <p className="text-sm font-semibold text-ink">
                          {expiry.expired ? "Live result link expired (24h)" : "Preview unavailable"}
                        </p>
                        <p className="mt-1 max-w-xs text-xs text-ink/65">
                          {expiry.expired
                            ? "Live Clothsy URLs work for up to 24 hours (and may expire sooner). Try this garment on again to generate a fresh image."
                            : "No local thumbnail could be cached for this entry."}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {enlargedItem.tryOnId && (
                  <p className="mt-3 text-center text-xs text-ink/65">
                    Try-on ID:{" "}
                    <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-[11px] select-all">
                      {enlargedItem.tryOnId}
                    </code>
                  </p>
                )}

                <div aria-live="polite" className="mt-2 min-h-[1.25rem] text-center">
                  {feedback && <p className="text-xs font-semibold text-accent">{feedback}</p>}
                </div>

                {/* Lightbox actions — all >=44px */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {canCompareGarment && (
                    <button
                      type="button"
                      aria-pressed={showGarmentCompare}
                      onClick={() => setShowGarmentCompare((v) => !v)}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold transition ${
                        showGarmentCompare
                          ? "bg-accent text-white"
                          : "bg-cream text-ink ring-1 ring-ink/15 hover:ring-ink"
                      }`}
                    >
                      {showGarmentCompare ? "Single view" : "Compare with garment"}
                    </button>
                  )}

                  {downloadSrc && (
                    <a
                      href={downloadSrc}
                      download={downloadFileName(enlargedItem)}
                      target={downloadSrc.startsWith("http") ? "_blank" : undefined}
                      rel={downloadSrc.startsWith("http") ? "noreferrer" : undefined}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-white transition hover:bg-accent"
                    >
                      Download image
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={liveLinkUnavailable}
                    onClick={() => void handleShare(enlargedItem)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {liveLinkUnavailable ? "Link expired" : "Share link"}
                  </button>

                  <button
                    type="button"
                    disabled={shareCardBusyId === enlargedItem.id}
                    onClick={() => void handleShareCard(enlargedItem)}
                    aria-label={`Share a PNG card for ${enlargedItem.productName} (saved result thumbnail, catalogue price and shop link; original photo is never included)`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent/10 px-4 text-xs font-semibold text-accent ring-1 ring-accent/40 transition hover:bg-accent hover:text-white disabled:cursor-wait disabled:opacity-60"
                  >
                    {shareCardBusyId === enlargedItem.id ? "Making card…" : "Share card (PNG)"}
                  </button>

                  {enlargedSource.productHref && (
                    <Link
                      href={enlargedSource.productHref}
                      onClick={closeLightbox}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
                    >
                      View product →
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(enlargedItem.id)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        );
      })()}

      {/* Two-item Comparison Modal */}
      {compareMounted && comparePair && ready && (
        <TryOnCompareModal
          open={compareOpen}
          onClose={() => setCompareOpen(false)}
          heading="Compare two try-ons"
          description="View side by side or switch to Slider mode to inspect styling, then open the original listing to shop."
          left={toComparePane(comparePair[0], "Look A", currentNow)}
          right={toComparePane(comparePair[1], "Look B", currentNow)}
          defaultView="side-by-side"
          allowSwap
          disclaimer={
            comparePair.some((i) => i.outfit)
              ? OUTFIT_DISCLAIMER
              : comparePair.some((i) => i.mode === "mock")
                ? "Visualization only — simulated previews are not AI. Not a fit or size recommendation."
                : AI_VISUALIZATION_DISCLAIMER
          }
        />
      )}
    </div>
  );
}
