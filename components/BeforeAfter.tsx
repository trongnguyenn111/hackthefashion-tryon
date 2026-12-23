"use client";

import { useCallback, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";

interface BeforeAfterProps {
  /** The "before" image — the shopper's original photo. */
  beforeSrc: string;
  /** The "after" image — the AI try-on (or simulated preview). */
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeAlt?: string;
  afterAlt?: string;
  /** Accessible label for the slider control. */
  ariaLabel?: string;
  /** Small badge shown bottom-left, e.g. "AI-GENERATED TRY-ON". */
  badge?: { text: string; className: string } | null;
}

/**
 * BeforeAfter — a draggable comparison slider: the "after" image is the
 * full layer, the "before" image sits on top clipped to the left of the
 * handle. Pointer drag on the container moves the handle; keyboard users
 * get the same control via arrow keys (role="slider").
 */
export default function BeforeAfter({
  beforeSrc,
  afterSrc,
  beforeLabel = "Before",
  afterLabel = "After",
  beforeAlt = "Before",
  afterAlt = "After",
  ariaLabel = "Drag to compare your photo with the try-on",
  badge,
}: BeforeAfterProps) {
  const [pos, setPos] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(96, Math.max(4, pct)));
  }, []);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    // Window-level move/up listeners: robust even if the pointer leaves the
    // slider or pointer capture is unavailable in the browser.
    draggingRef.current = true;
    updateFromClientX(e.clientX);
    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      updateFromClientX(ev.clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp() {
    draggingRef.current = false;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPos((p) => Math.max(4, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPos((p) => Math.min(96, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPos(4);
    } else if (e.key === "End") {
      e.preventDefault();
      setPos(96);
    }
  }

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      aria-valuetext={`${Math.round(pos)} percent before, ${Math.round(100 - pos)} percent after`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      onDragStart={(e) => e.preventDefault()}
      className="relative aspect-[3/4] w-full cursor-ew-resize touch-none select-none overflow-hidden bg-cream outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* After — full layer underneath */}
      <SafeImage
        src={afterSrc}
        alt={afterAlt}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="pointer-events-none object-contain bg-cream"
      />
      {/* Before — clipped to the left of the handle */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <SafeImage
          src={beforeSrc}
          alt={beforeAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain bg-cream"
        />
      </div>
      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)]" />
        <div className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg ring-1 ring-ink/15">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 7l-4 5 4 5" />
            <path d="M16 7l4 5-4 5" />
          </svg>
        </div>
      </div>
      {/* Labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
        {afterLabel}
      </span>
      {badge && (
        <span
          className={`pointer-events-none absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${badge.className}`}
        >
          {badge.text}
        </span>
      )}
    </div>
  );
}
