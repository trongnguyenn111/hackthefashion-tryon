"use client";

import Link from "next/link";
import { MAX_COMPARE, useCompare } from "@/lib/compare";

export default function CompareBar() {
  const { products, count, clear } = useCompare();

  if (count === 0) return null;

  const canCompare = count >= 2;

  return (
    <div
      role="region"
      aria-label="Compare selected pieces"
      className="fixed inset-x-0 bottom-0 z-40 w-full border-t border-white/15 bg-ink text-white shadow-[0_-8px_30px_-12px_rgba(28,25,23,0.5)]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <span className="shrink-0 text-sm font-bold text-white">
            Compare ({count}/{MAX_COMPARE})
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
            {products.map((p) => (
              <span
                key={p.id}
                title={p.name}
                className="max-w-[8rem] truncate rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 ring-1 ring-white/15 sm:max-w-[12rem]"
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/compare"
            aria-disabled={!canCompare ? "true" : undefined}
            onClick={(e) => {
              if (!canCompare) e.preventDefault();
            }}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              canCompare
                ? "bg-accent text-white hover:bg-white hover:text-ink"
                : "cursor-not-allowed bg-white/15 text-white/50"
            }`}
          >
            Compare now
          </Link>
          <button
            type="button"
            onClick={clear}
            className="rounded-full px-3.5 py-2 text-xs font-semibold text-white/80 ring-1 ring-white/25 transition hover:bg-white/10 hover:text-white sm:text-sm"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
