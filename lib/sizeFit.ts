import type { Product } from "./products";

/**
 * Honest size-data resolution + recommendation (TryOn r5, Muse Spark).
 *
 * Audit finding this replaces: SizeFit used to render a generic, unsourced
 * chest chart for every letter size (including skirts/leggings), an EU
 * foot-length chart that never matched the catalogue's US shoe sizes 5–10
 * (every cell rendered "—"), assumed numeric bottoms were waist inches, and
 * labelled BMI 18.5–27 a "Good match" although height/weight were never
 * compared with any garment measurement. None of that was sourced per item.
 *
 * Rule now: garment measurements are shown only when the catalogue entry
 * itself carries a sourced `sizeChart` (https source + measurements keyed
 * by sizes in that product's own run). No current catalogue entry carries
 * one, so every piece reports SIZE_DATA_UNAVAILABLE. A verified original
 * listing (`shopUrl`, 6 of 31 pieces) is linked separately as a place to
 * check size options — it is NOT presented as a verified size chart,
 * because no size data was copied or verified from it into this catalogue.
 */

export const SIZE_DATA_UNAVAILABLE = "size data unavailable from source";

export type SizeData =
  | {
      status: "sourced";
      sourceUrl: string;
      sourceLabel: string;
      /** Measurement text per size label, exactly as sourced. */
      measurements: Record<string, string>;
      originalListingUrl: string | null;
    }
  | {
      status: "unavailable";
      message: typeof SIZE_DATA_UNAVAILABLE;
      originalListingUrl: string | null;
    };

/** Only a well-formed https:// URL with no embedded credentials is linkable. */
function verifiedHttpsUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" || !parsed.hostname) return null;
    if (parsed.username || parsed.password) return null;
    return value;
  } catch {
    return null;
  }
}

/**
 * Resolve what size data we may honestly show for a product. A sourced
 * chart must link its source and carry non-empty measurement text for at
 * least one size in the product's own run, with no keys outside that run
 * (a stray key means the chart was copied from a different size run).
 * Anything else is unavailable — never a generic chart.
 */
export function resolveSizeData(product: Product): SizeData {
  const originalListingUrl = verifiedHttpsUrl(product.shopUrl);
  const chart = product.sizeChart;
  const sourceUrl = verifiedHttpsUrl(chart?.sourceUrl);
  if (chart && sourceUrl && chart.sourceLabel.trim()) {
    const entries = Object.entries(chart.measurements);
    const valid =
      entries.length > 0 &&
      entries.every(
        ([size, text]) => product.sizes.includes(size) && text.trim().length > 0,
      );
    if (valid) {
      return {
        status: "sourced",
        sourceUrl,
        sourceLabel: chart.sourceLabel.trim(),
        measurements: chart.measurements,
        originalListingUrl,
      };
    }
  }
  return { status: "unavailable", message: SIZE_DATA_UNAVAILABLE, originalListingUrl };
}

export interface SizeAdvice {
  recommended: string;
  note: string;
  /** Qualitative only — never a percentage, never "Good match". */
  confidence: "Low — rough estimate";
  /** What the recommendation actually rests on, and what it cannot know. */
  confidenceBasis: string;
  sizeData: SizeData;
}

/** Shift within the PRODUCT's own size run (not a fixed XS–XXL table). */
function shiftSize(sizes: string[], size: string, steps: number): string {
  const i = sizes.indexOf(size);
  if (i === -1) return sizes[Math.floor(sizes.length / 2)] ?? size;
  return sizes[Math.min(sizes.length - 1, Math.max(0, i + steps))];
}

/**
 * Recommend from the shopper's usual size plus the catalogue fit label
 * only. Height/weight are deliberately not asked for: with no sourced
 * garment measurements to compare them against, they cannot improve the
 * answer, and collecting them would imply a precision we do not have.
 * Returns null for one-size pieces (nothing to choose).
 */
export function recommendSize(product: Product, usualSize: string): SizeAdvice | null {
  if (product.sizes.length <= 1) return null;
  const usual = product.sizes.includes(usualSize)
    ? usualSize
    : (product.sizes[Math.floor(product.sizes.length / 2)] ?? usualSize);

  let shift = 0;
  let note: string;
  if (product.fit === "Runs slim — size up") {
    shift = 1;
    note = "The catalogue fit label for this piece is “Runs slim — size up”, so the suggestion is one size up from your usual.";
  } else if (product.fit === "Runs roomy — size down") {
    shift = -1;
    note = "The catalogue fit label for this piece is “Runs roomy — size down”, so the suggestion is one size down from your usual.";
  } else if (product.fit === "Relaxed fit") {
    note = "The catalogue fit label for this piece is “Relaxed fit”, so the suggestion keeps your usual size for the intended easy drape.";
  } else {
    note = "The catalogue fit label for this piece is “True to size”, so the suggestion keeps your usual size.";
  }

  const recommended = shiftSize(product.sizes, usual, shift);
  if (shift !== 0 && recommended === usual) {
    note = `${usual} is already the ${shift > 0 ? "largest" : "smallest"} size in this catalogue run, so the fit-label adjustment cannot move ${shift > 0 ? "up" : "down"} — check the original listing's size options before ordering.`;
  }

  const sizeData = resolveSizeData(product);
  const confidenceBasis =
    sizeData.status === "sourced"
      ? "This rests only on your usual size and the catalogue fit label. Sourced measurements are linked below so you can check them against your own measurements — we have not compared them for you, and the fit label itself is not independently verified. Treat it as a starting point, not a guarantee."
      : "This rests only on your usual size and the catalogue fit label, which is not independently verified. No sourced garment measurements are available for this piece to check against your body, so brands that size differently can still surprise you. Treat it as a starting point, not a guarantee.";

  return {
    recommended,
    note,
    confidence: "Low — rough estimate",
    confidenceBasis,
    sizeData,
  };
}
