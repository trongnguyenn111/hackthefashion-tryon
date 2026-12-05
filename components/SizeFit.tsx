"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/products";

// Rough chest (cm) reference per LETTER size, for the on-page size chart.
const CHEST_CHART: Record<string, number> = { XS: 84, S: 89, M: 94, L: 99, XL: 104, XXL: 109 };

// Approx foot length (cm) per EU shoe size — standard brand-chart values.
const FOOT_CHART: Record<string, number> = {
  "36": 23.0, "37": 23.5, "38": 24.1, "39": 24.8, "40": 25.4,
  "41": 26.0, "42": 26.7, "43": 27.3, "44": 28.0, "45": 28.6,
};

/** Shift within the PRODUCT's own size run (not a fixed XS–XXL table). */
function shiftSize(sizes: string[], size: string, steps: number): string {
  const i = sizes.indexOf(size);
  if (i === -1) return sizes[Math.floor(sizes.length / 2)] ?? size;
  return sizes[Math.min(sizes.length - 1, Math.max(0, i + steps))];
}

export default function SizeFit({ product }: { product: Product }) {
  // Default to the middle of THIS product's size run ("M" when it exists,
  // the middle number for shoes/jeans) — never a size the product doesn't sell.
  const defaultSize = useMemo(() => {
    if (product.sizes.includes("M")) return "M";
    return product.sizes[Math.floor(product.sizes.length / 2)] ?? "";
  }, [product.sizes]);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [usual, setUsual] = useState(defaultSize);
  const [submitted, setSubmitted] = useState(false);
  const activeUsual = product.sizes.includes(usual) ? usual : defaultSize;

  const advice = useMemo(() => {
    if (!submitted) return null;
    let shift = 0;
    let note = "";
    if (product.fit === "Runs slim — size up") {
      shift = 1;
      note = "This piece runs slim through the body, so we recommend one size up from your usual.";
    } else if (product.fit === "Runs roomy — size down") {
      shift = -1;
      note = "This piece runs roomy, so one size down will sit closer to the body.";
    } else if (product.fit === "Relaxed fit") {
      note = "Relaxed cut — your usual size gives the intended easy drape. Size down only if you want a neater fit.";
    } else {
      note = "True to size — your usual size should fit as designed.";
    }
    const recommended = shiftSize(product.sizes, activeUsual, shift);
    if (shift > 0 && recommended === activeUsual) {
      note = `${activeUsual} is already the largest size in this run, and this piece runs slim — check the chart below before ordering.`;
    } else if (shift < 0 && recommended === activeUsual) {
      note = `${activeUsual} is already the smallest size in this run, and this piece runs roomy — check the chart below before ordering.`;
    }
    const h = Number(height);
    const w = Number(weight);
    // Honest confidence: a QUALITATIVE estimate, not a fake precise %.
    // It only says how much the recommendation rests on: your usual size +
    // this item's cut, optionally cross-checked against height/weight.
    // A try-on photo shows how it LOOKS — size still follows measurements.
    let level: "Good match" | "Rough estimate";
    let basis: string;
    if (h > 0 && w > 0) {
      const bmi = w / ((h / 100) * (h / 100));
      if (bmi >= 18.5 && bmi <= 27) {
        level = "Good match";
        basis =
          "Your usual size, this item's cut, and a height/weight check that looks consistent — a solid starting point, not a guarantee.";
      } else {
        level = "Rough estimate";
        basis =
          "Your usual size and this item's cut. Height/weight look outside the usual band for this size run, so double-check the chart below.";
      }
    } else {
      level = "Rough estimate";
      basis =
        "Your usual size and this item's cut only. Add height and weight for a better cross-check.";
    }
    const available = product.sizes.includes(recommended);
    return { recommended, note, level, basis, available };
  }, [submitted, product, activeUsual, height, weight]);

  if (product.sizes.length === 1) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
        <h3 className="text-base font-semibold text-ink">Find your fit</h3>
        <p className="mt-1 text-sm text-ink/60">
          One size fits most — there&apos;s no size to choose for this piece.
        </p>
        <p className="mt-2 text-xs text-ink/50">
          Cut: {product.fit} · Fabric: {product.fabric}
        </p>
      </div>
    );
  }

  const isNumericSizes = product.sizes.every((s) => /^\d+$/.test(s));
  const chartLabel = product.category === "Shoes" ? "Foot length (cm)" : product.category === "Bottoms" ? "Waist (in)" : "Chest (cm)";
  const chartValue = (s: string): string => {
    if (product.category === "Shoes") return FOOT_CHART[s] != null ? String(FOOT_CHART[s].toFixed(1)) : "—";
    if (product.category === "Bottoms") return s; // jeans size number IS the waist in inches
    return CHEST_CHART[s] != null ? String(CHEST_CHART[s]) : "—";
  };

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
      <h3 className="text-base font-semibold text-ink">Find your fit</h3>
      <p className="mt-1 text-sm text-ink/60">
        Answer three quick questions and we&apos;ll recommend a size for this exact piece — so it fits
        first time, and doesn&apos;t come back.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs font-medium text-ink/60">Height (cm)</span>
          <input
            type="number"
            min={130}
            max={220}
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="e.g. 172"
            className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink/60">Weight (kg)</span>
          <input
            type="number"
            min={30}
            max={200}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 64"
            className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink/60">Your usual size</span>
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
            Recommended size:{" "}
            <strong className="text-lg text-accent">{advice.recommended}</strong>
            {!advice.available && (
              <span className="ml-2 text-xs font-medium text-red-700">
                (not in this product&apos;s size run — nearest available: {product.sizes.join(", ")})
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-ink/70">{advice.note}</p>
          <p className="mt-2 text-xs text-ink/55">
            <strong className="text-ink/75">Estimated fit: {advice.level}.</strong> {advice.basis}{" "}
            A try-on photo shows how it looks — size still follows your measurements.
          </p>
        </div>
      )}

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium text-ink hover:text-accent">
          Size chart — {isNumericSizes ? chartLabel.toLowerCase() : "chest measurements"}
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-ink/50">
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
                <td className="whitespace-nowrap py-1.5 pr-2">{chartLabel}</td>
                {product.sizes.map((s) => (
                  <td key={s} className="whitespace-nowrap py-1.5 pr-2">
                    {chartValue(s)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink/50">
          Cut: {product.fit} · Fabric: {product.fabric}
        </p>
      </details>
    </div>
  );
}
