"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import ProductSource from "@/components/ProductSource";
import { formatPrice } from "@/lib/formatPrice";
import { resolveProductSource } from "@/lib/productSource";
import type { Product } from "@/lib/products";
import {
  buildOutfitHistoryEntry,
  createOutfitThumbnail,
  outfitBottoms,
  outfitDisplayName,
  outfitTops,
  outfitTotal,
  resolveOutfitPair,
  OUTFIT_BADGE,
  OUTFIT_DISCLAIMER,
} from "@/lib/outfitBuilder";
import { useTryOnHistory } from "@/lib/tryOnHistory";

/**
 * Honest outfit builder (TryOn r4): pick one real catalogue Top and one real
 * catalogue Bottom, preview them as a SIMULATED outfit board (two catalogue
 * photos stacked — nobody is wearing anything), and save the board to
 * My Try-Ons with a per-piece shop row. No photo upload, no /api/tryon call,
 * no Clothsy credit, in live mode too.
 */
function PiecePicker({
  legend,
  pieces,
  selectedId,
  onSelect,
}: {
  legend: string;
  pieces: Product[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold uppercase tracking-[0.14em] text-ink">
        {legend} <span className="font-medium normal-case tracking-normal text-ink/65">({pieces.length} in catalogue)</span>
      </legend>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {pieces.map((piece) => {
          const selected = piece.id === selectedId;
          const source = resolveProductSource(piece.id, piece.name);
          return (
            <div
              key={piece.id}
              className={`overflow-hidden rounded-2xl bg-white transition ${
                selected
                  ? "ring-2 ring-accent shadow-[0_18px_45px_-25px_rgba(194,65,12,0.45)]"
                  : "ring-1 ring-ink/10"
              }`}
            >
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`${selected ? "Selected" : "Select"} ${legend.toLowerCase()}: ${piece.name}`}
                onClick={() => onSelect(piece.id)}
                className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              >
                <span className="relative block aspect-[3/4] w-full overflow-hidden bg-cream">
                  <SafeImage
                    src={piece.image}
                    alt={`Catalogue photo of ${piece.name}`}
                    fill
                    sizes="(max-width: 640px) 46vw, 220px"
                    className="object-cover"
                  />
                  {selected && (
                    <span className="absolute right-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white">
                      ✓ Selected
                    </span>
                  )}
                </span>
                <span className="block p-3 pb-1">
                  <span className="line-clamp-2 text-sm font-semibold text-ink">{piece.name}</span>
                  <span className="mt-0.5 block text-xs text-ink/65">
                    {formatPrice(piece.price)} · {piece.brand} · {piece.category}
                  </span>
                </span>
              </button>
              <div className="px-3 pb-3">
                <ProductSource source={source} />
                <Link
                  href={`/product/${encodeURIComponent(piece.id)}`}
                  className="mt-1 inline-flex min-h-[44px] items-center text-xs font-semibold text-accent underline-offset-2 hover:underline"
                >
                  View product →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function OutfitBuilder() {
  const { addEntry } = useTryOnHistory();
  const tops = useMemo(() => outfitTops(), []);
  const bottoms = useMemo(() => outfitBottoms(), []);

  // Defaults: first catalogue Top; first Bottom carrying a verified listing
  // (so the saved board demonstrates a real shop link), else first Bottom.
  const [topId, setTopId] = useState(() => tops[0]?.id ?? "");
  const [bottomId, setBottomId] = useState(
    () => bottoms.find((b) => b.shopUrl)?.id ?? bottoms[0]?.id ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const pair = resolveOutfitPair(topId, bottomId);

  async function handleSave() {
    if (!pair || saving) return;
    setSaving(true);
    setFeedback(null);
    setSaved(false);
    try {
      // Client-only composite of the two catalogue thumbnails. If a CDN
      // blocks canvas reads, thumbnail is null and the board still saves —
      // My Try-Ons then shows the two catalogue images side by side.
      const thumbnail = await createOutfitThumbnail(pair.top, pair.bottom);
      const entry = buildOutfitHistoryEntry(pair.top.id, pair.bottom.id, thumbnail);
      if (!entry) {
        setFeedback("That pair is not a real catalogue Top + Bottom, so nothing was saved.");
        return;
      }
      const result = addEntry(entry);
      if (result.id && result.persisted) {
        setSaved(true);
        setFeedback(
          thumbnail
            ? "Saved to My Try-Ons as a SIMULATED outfit board (composite thumbnail + shop link per piece). No AI try-on was run."
            : "Saved to My Try-Ons as a SIMULATED outfit board. The composite thumbnail could not be made in this browser, so the board shows the two catalogue photos instead. No AI try-on was run.",
        );
      } else if (result.id) {
        setSaved(true);
        setFeedback(
          result.notice ??
            "Outfit board is visible for this tab session, but browser storage could not persist it.",
        );
      } else {
        setFeedback(result.notice ?? "Could not save this outfit board.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-8">
        <PiecePicker legend="1 · Pick a top" pieces={tops} selectedId={topId} onSelect={(id) => { setTopId(id); setSaved(false); }} />
        <PiecePicker legend="2 · Pick a bottom" pieces={bottoms} selectedId={bottomId} onSelect={(id) => { setBottomId(id); setSaved(false); }} />
      </div>

      {/* Simulated board preview + save */}
      <section
        aria-label="Simulated outfit board preview"
        className="h-fit rounded-3xl bg-white p-4 ring-1 ring-ink/10 sm:p-5 lg:sticky lg:top-24"
      >
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Outfit board</p>
        {pair ? (
          <>
            <div className="relative mt-3 overflow-hidden rounded-2xl bg-cream ring-1 ring-ink/10">
              <div className="relative aspect-[3/2] w-full">
                <SafeImage
                  src={pair.top.image}
                  alt={`Catalogue photo of top: ${pair.top.name}`}
                  fill
                  sizes="(max-width: 1024px) 92vw, 360px"
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Top
                </span>
              </div>
              <div className="relative aspect-[3/2] w-full">
                <SafeImage
                  src={pair.bottom.image}
                  alt={`Catalogue photo of bottom: ${pair.bottom.name}`}
                  fill
                  sizes="(max-width: 1024px) 92vw, 360px"
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Bottom
                </span>
              </div>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-amber-950 shadow">
                {OUTFIT_BADGE}
              </span>
            </div>

            <h2 className="mt-4 text-base font-semibold leading-snug text-ink">
              {outfitDisplayName(pair.top, pair.bottom)}
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-ink/70">
              {([["Top", pair.top], ["Bottom", pair.bottom]] as const).map(([role, piece]) => (
                <li key={piece.id}>
                  <span className="font-semibold text-ink">{role}:</span>{" "}
                  <Link
                    href={`/product/${encodeURIComponent(piece.id)}`}
                    className="font-medium text-ink underline-offset-2 hover:text-accent hover:underline"
                  >
                    {piece.name}
                  </Link>{" "}
                  · {formatPrice(piece.price)} · {piece.brand}
                  <ProductSource source={resolveProductSource(piece.id, piece.name)} className="block" />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold text-ink">
              Total {formatPrice(outfitTotal(pair.top, pair.bottom))}{" "}
              <span className="font-normal text-ink/65">(sum of the two catalogue prices)</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/65">{OUTFIT_DISCLAIMER}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink/65">
              Saving stores this board on this device in My Try-Ons. No photo is uploaded, no AI
              try-on is run, and no Clothsy credit is spent — try each piece on separately in the
              Studio for a real AI result.
            </p>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Saving board…" : "Save simulated outfit to My Try-Ons"}
            </button>
            <div aria-live="polite" className="min-h-[1.25rem] pt-2">
              {feedback && <p className="text-xs font-medium leading-relaxed text-accent">{feedback}</p>}
            </div>
            {saved && (
              <Link
                href="/my-tryons"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink"
              >
                View in My Try-Ons →
              </Link>
            )}
          </>
        ) : (
          <p className="mt-3 text-sm text-ink/65">
            Pick one Top and one Bottom from the catalogue to preview the board.
          </p>
        )}
      </section>
    </div>
  );
}
