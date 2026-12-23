"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import BeforeAfter from "@/components/BeforeAfter";
import { useModalA11y } from "@/lib/useModalA11y";
import ProductSource from "@/components/ProductSource";
import type { ProductSource as ProductSourceData } from "@/lib/productSource";

export interface ComparePane {
  label: string;
  title: string;
  subtitle?: string | null;
  imageSrc: string | null;
  imageAlt: string;
  fallbackText?: string;
  badge?: { text: string; className: string } | null;
  statusNote?: string | null;
  productHref?: string | null;
  /**
   * Compare-to-shop source for a try-on result pane: garment name plus the
   * verified original-listing URL (or null → "Source unavailable"). Omit
   * entirely for non-result panes (e.g. the shopper's original photo).
   */
  source?: Pick<ProductSourceData, "name" | "originalListingUrl"> | null;
  /**
   * Per-piece sources for a simulated outfit board pane (Top + Bottom), each
   * with its own verified listing link or "Source unavailable". When set,
   * these render instead of the single `source` row.
   */
  sources?: Pick<ProductSourceData, "name" | "originalListingUrl">[] | null;
}

interface TryOnCompareModalProps {
  open: boolean;
  onClose: () => void;
  heading: string;
  description?: string;
  left: ComparePane;
  right: ComparePane;
  /** Default layout when opened. */
  defaultView?: "side-by-side" | "slider";
  /** Allow swapping left and right panes (e.g. when comparing 2 try-ons). */
  allowSwap?: boolean;
  /** Honest visualization label shown under the comparison. */
  disclaimer?: string;
}

/**
 * Accessible comparison dialog supporting both Side-by-Side (390px-friendly 2-column)
 * and interactive Slider overlay views. Works both for comparing 2 saved try-on
 * results and for comparing an enlarged try-on result against the original photo.
 */
export default function TryOnCompareModal({
  open,
  onClose,
  heading,
  description,
  left,
  right,
  defaultView = "side-by-side",
  allowSwap = false,
  disclaimer,
}: TryOnCompareModalProps) {
  const titleId = useId();
  const [view, setView] = useState<"side-by-side" | "slider">(defaultView);
  const [swapped, setSwapped] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Reset transient modal state if Next.js 16 <Activity> hides this route.
  useLayoutEffect(() => {
    return () => {
      onCloseRef.current();
    };
  }, []);

  // Sync default view and reset swap whenever modal opens.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView(defaultView);
    setSwapped(false);
  }, [open, defaultView]);

  // Real focus trap, background inert/aria-hidden, Escape close, scroll lock, and focus restore.
  useModalA11y({
    open,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onClose,
  });

  if (!open || typeof document === "undefined") return null;

  const paneA = swapped ? right : left;
  const paneB = swapped ? left : right;
  const canUseSlider = Boolean(paneA.imageSrc && paneB.imageSrc);
  const activeView = view === "slider" && canUseSlider ? "slider" : "side-by-side";

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-2.5 backdrop-blur-xs outline-none sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-ink/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 bg-cream/70 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-lg font-semibold text-ink sm:text-2xl">
              {heading}
            </h2>
            {description && <p className="mt-0.5 text-xs text-ink/65 sm:text-sm">{description}</p>}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-ink ring-1 ring-ink/15 transition hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            ×
          </button>
        </div>

        {/* Toolbar: view toggle + optional swap */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-white px-4 py-2.5 sm:px-6">
          <div className="inline-flex rounded-full bg-cream p-1 ring-1 ring-ink/10" role="group" aria-label="Comparison view mode">
            <button
              type="button"
              aria-pressed={activeView === "side-by-side"}
              onClick={() => setView("side-by-side")}
              className={`min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                activeView === "side-by-side"
                  ? "bg-ink text-white"
                  : "text-ink/75 hover:text-ink"
              }`}
            >
              Side by side
            </button>
            <button
              type="button"
              aria-pressed={activeView === "slider"}
              disabled={!canUseSlider}
              onClick={() => setView("slider")}
              title={!canUseSlider ? "Both images must be available to use the slider" : undefined}
              className={`min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:text-sm ${
                activeView === "slider"
                  ? "bg-ink text-white"
                  : "text-ink/75 hover:text-ink"
              }`}
            >
              Slider
            </button>
          </div>

          {allowSwap && (
            <button
              type="button"
              onClick={() => setSwapped((s) => !s)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-4 sm:text-sm"
            >
              <span aria-hidden="true">⇄</span> Swap left &amp; right
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6">
          {activeView === "slider" && canUseSlider ? (
            <div className="mx-auto max-w-md">
              <div className="overflow-hidden rounded-2xl ring-1 ring-ink/10">
                <BeforeAfter
                  beforeSrc={paneA.imageSrc!}
                  afterSrc={paneB.imageSrc!}
                  beforeLabel={paneA.label}
                  afterLabel={paneB.label}
                  beforeAlt={paneA.imageAlt}
                  afterAlt={paneB.imageAlt}
                  ariaLabel={`Drag to compare ${paneA.title} on the left with ${paneB.title} on the right`}
                  badge={paneB.badge ?? null}
                />
              </div>
              <p className="mt-2.5 text-center text-xs text-ink/65">
                Drag or use the Left / Right arrow keys to compare <strong>{paneA.title}</strong> (left) and{" "}
                <strong>{paneB.title}</strong> (right).
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:gap-4">
                {[paneA, paneB].map((pane, idx) => (
                  <div key={`${pane.label}-${idx}`} className="rounded-2xl bg-cream p-3 ring-1 ring-ink/10">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-accent">{pane.label}</p>
                    <p className="mt-0.5 font-semibold text-ink">{pane.title}</p>
                    {pane.subtitle && <p className="mt-0.5 text-ink/65">{pane.subtitle}</p>}
                    {pane.statusNote && <p className="mt-1 text-[11px] text-ink/65">{pane.statusNote}</p>}
                    {pane.sources
                      ? pane.sources.map((src, i) => (
                          <ProductSource key={i} source={src} className="mt-1.5" />
                        ))
                      : pane.source && <ProductSource source={pane.source} className="mt-1.5" />}
                    {pane.productHref && (
                      <Link
                        href={pane.productHref}
                        onClick={onClose}
                        className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
                      >
                        View product →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
              {[paneA, paneB].map((pane, idx) => (
                <figure
                  key={`${pane.label}-${idx}`}
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream">
                    {pane.imageSrc ? (
                      <SafeImage
                        src={pane.imageSrc}
                        alt={pane.imageAlt}
                        fill
                        sizes="(max-width: 640px) 46vw, 400px"
                        className="object-contain bg-cream"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-3 text-center text-xs text-ink/65">
                        <p className="font-semibold text-ink/75">Preview unavailable</p>
                        {pane.fallbackText && <p className="mt-1">{pane.fallbackText}</p>}
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                      {pane.label}
                    </span>
                    {pane.badge && (
                      <span
                        className={`absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold sm:text-[11px] ${pane.badge.className}`}
                      >
                        {pane.badge.text}
                      </span>
                    )}
                  </div>
                  <figcaption className="flex flex-1 flex-col justify-between bg-white p-2.5 sm:p-4">
                    <div>
                      <p className="line-clamp-2 text-xs font-semibold text-ink sm:text-sm">{pane.title}</p>
                      {pane.subtitle && (
                        <p className="mt-0.5 text-[11px] text-ink/65 sm:text-xs">{pane.subtitle}</p>
                      )}
                      {pane.statusNote && (
                        <p className="mt-1 text-[11px] text-ink/65">{pane.statusNote}</p>
                      )}
                      {pane.sources
                        ? pane.sources.map((src, i) => (
                            <ProductSource key={i} source={src} className="mt-1.5" />
                          ))
                        : pane.source && <ProductSource source={pane.source} className="mt-1.5" />}
                    </div>
                    {pane.productHref && (
                      <Link
                        href={pane.productHref}
                        onClick={onClose}
                        className="mt-2.5 inline-flex min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
                      >
                        View product →
                      </Link>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {disclaimer && (
            <p className="mt-4 text-center text-xs font-medium text-ink/65">{disclaimer}</p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
