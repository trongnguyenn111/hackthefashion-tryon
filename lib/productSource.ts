import { getProduct, type Product } from "./products";

/**
 * Compare-to-shop source resolution (TryOn r2, Muse Spark).
 *
 * A try-on result only ever links to an "original listing" when its stable
 * catalogue `productId` resolves to a real catalogue entry that carries a
 * verified `shopUrl`. Anything else — a custom uploaded garment, a stale or
 * unknown productId, or a catalogue piece with no verified listing — is
 * reported honestly as "Source unavailable". We never guess a listing URL,
 * and the internal `/product/…` page is never passed off as the original
 * listing.
 */
export interface ProductSource {
  /** Catalogue product when `productId` resolves, otherwise null. */
  product: Product | null;
  /**
   * Display name: the catalogue name when resolved, otherwise the name
   * recorded with the try-on (never an invented name).
   */
  name: string;
  /** Verified original-listing URL from the catalogue, or null. */
  originalListingUrl: string | null;
  /** Internal catalogue page, only when the productId actually resolves. */
  productHref: string | null;
}

/** Honest label shown next to try-on results. */
export const AI_VISUALIZATION_DISCLAIMER =
  "AI visualization, not a fit or size recommendation.";

/** Same honesty for simulated (non-AI) previews. */
export const SIMULATED_VISUALIZATION_DISCLAIMER =
  "Simulated visualization — not AI, and not a fit or size recommendation.";

export function visualizationDisclaimer(mode: "live" | "mock"): string {
  return mode === "live"
    ? AI_VISUALIZATION_DISCLAIMER
    : SIMULATED_VISUALIZATION_DISCLAIMER;
}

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
 * Resolve the shop source for a try-on result from its stable productId.
 * `recordedName` is the garment name stored with the result, used only as
 * the display fallback when the productId no longer resolves.
 */
export function resolveProductSource(
  productId: string | null | undefined,
  recordedName?: string | null,
): ProductSource {
  const product = productId ? (getProduct(productId) ?? null) : null;
  if (!product) {
    const cleanName = recordedName
      ?.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);
    return {
      product: null,
      name: cleanName ? cleanName : "Custom garment",
      originalListingUrl: null,
      productHref: null,
    };
  }
  return {
    product,
    name: product.name,
    originalListingUrl: verifiedHttpsUrl(product.shopUrl),
    productHref: `/product/${encodeURIComponent(product.id)}`,
  };
}
