"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import { recommendSize, resolveSizeData } from "@/lib/sizeFit";

/**
 * Size guidance (TryOn r5): only sourced garment measurements are shown.
 * No catalogue entry currently carries a sourced size chart, so every
 * piece says "size data unavailable from source" rather than rendering a
 * generic chest/foot/waist chart. The recommendation is the shopper's
 * usual size adjusted by the catalogue fit label, labelled low-confidence
 * with the reason. See lib/sizeFit.ts for the audit behind this.
 */
export default function SizeFit({ product }: { product: Product }) {
  const sizeData = useMemo(() => resolveSizeData(product), [product]);
  // Default to the middle of THIS product's size run ("M" when it exists,
  // the middle number for shoes/jeans) — never a size the product doesn't sell.
  const defaultSize = useMemo(() => {
    if (product.sizes.includes("M")) return "M";
    return product.sizes[Math.floor(product.sizes.length / 2)] ?? "";
  }, [product.sizes]);
  const [usual, setUsual] = useState(defaultSize);
  const [submitted, setSubmitted] = useState(false);
  const activeUsual = product.sizes.includes(usual) ? usual : defaultSize;
  const advice = submitted ? recommendSize(product, activeUsual) : null;

  const sourceBlock = (
    <div className="mt-3 text-xs leading-relaxed text-ink/65">
      {sizeData.status === "sourced" ? (
        <>
          <p>
            Size measurements from{" "}
            <a
              href={sizeData.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline underline-offset-2 hover:text-ink"
            >
              {sizeData.sourceLabel} ↗
            </a>
            :
          </p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-ink/65">
                  <th className="whitespace-nowrap py-1.5 pr-2 font-medium">Size</th>
                  {product.sizes.map((s) => (
                    <th key={s} className="whitespace-nowrap py-1.5 pr-2 font-medium">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="text-ink/75">
                  <td className="whitespace-nowrap py-1.5 pr-2">Measurement</td>
                  {product.sizes.map((s) => (
                    <td key={s} className="whitespace-nowrap py-1.5 pr-2">
                      {sizeData.measurements[s] ?? "—"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>
          <strong className="text-ink/75">{sizeData.message}</strong> — this catalogue
          carries size labels only ({product.sizes.join(" · ")}), with no sourced garment
          measurements to show, so we don&apos;t display a generic size chart.
          {sizeData.originalListingUrl ? (
            <>
              {" "}
              You can check the size options at the{" "}
              <a
                href={sizeData.originalListingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent underline underline-offset-2 hover:text-ink"
              >
                original listing ↗
              </a>{" "}
              (linked in the catalogue for this piece; its size data has not been copied or
              verified here).
            </>
          ) : (
            <> No verified original listing is linked for this piece either.</>
          )}
        </p>
      )}
      <p className="mt-2">
        Catalogue fit label: {product.fit} · Fabric: {product.fabric}. The fit label is a
        catalogue label, not independently verified from a size source.
      </p>
    </div>
  );

  if (product.sizes.length === 1) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
        <h3 className="text-base font-semibold text-ink">Find your fit</h3>
        <p className="mt-1 text-sm text-ink/65">
          One size in this catalogue — there&apos;s no size to choose for this piece.
        </p>
        {sourceBlock}
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
      <h3 className="text-base font-semibold text-ink">Find your fit</h3>
      <p className="mt-1 text-sm text-ink/65">
        Tell us your usual size and we&apos;ll adjust it by this piece&apos;s catalogue fit
        label. That&apos;s all this can honestly do — see the confidence note below.
      </p>

      <div className="mt-4">
        <label className="block max-w-xs">
          <span className="text-xs font-medium text-ink/65">Your usual size</span>
          <select
            value={activeUsual}
            onChange={(e) => setUsual(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          >
            {product.sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={() => setSubmitted(true)}
        className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent"
      >
        Recommend my size
      </button>

      {advice && (
        <div className="mt-4 rounded-2xl bg-cream p-4 ring-1 ring-ink/10">
          <p className="text-sm text-ink">
            Suggested size:{" "}
            <strong className="text-lg text-accent">{advice.recommended}</strong>
          </p>
          <p className="mt-1 text-sm text-ink/70">{advice.note}</p>
          <p className="mt-2 text-xs leading-relaxed text-ink/65">
            <strong className="text-ink/75">Confidence: {advice.confidence}.</strong>{" "}
            {advice.confidenceBasis} A try-on photo shows how it looks — size still follows
            your measurements.
          </p>
        </div>
      )}

      {sourceBlock}
    </div>
  );
}
