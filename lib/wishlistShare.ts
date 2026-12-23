import { getProduct, type Product } from "./products";
import { resolveProductSource } from "./productSource";

/**
 * Shareable wishlist links (TryOn r7, Muse Spark).
 *
 * A share link encodes ONLY real catalogue `productId`s:
 *   /wishlist?ids=<encodeURIComponent(id)>,<encodeURIComponent(id)>,…
 * No name, email, cart sizes/quantities, photos, or any other personal data
 * ever enters the URL. Ids that do not resolve to a real catalogue piece are
 * dropped when *creating* a link, and reported as `available: false`
 * (unavailable) when *opening* one — a piece removed from the catalogue
 * since the link was made is shown honestly instead of silently vanishing
 * or being replaced with a guessed product/link.
 */

/** Hard caps for a hand-edited / hostile `?ids=` value. */
export const MAX_SHARED_WISHLIST_IDS = 50;
export const MAX_PRODUCT_ID_LENGTH = 96;

export interface SharedWishlistEntry {
  /** The id exactly as carried by the link (trimmed, length-capped). */
  id: string;
  /** Real catalogue product, or null when the id no longer resolves. */
  product: Product | null;
  available: boolean;
  /** Internal shop page (`/product/<id>`), only for available pieces. */
  productHref: string | null;
  /**
   * Verified original-listing URL from the catalogue `shopUrl`, or null.
   * Never guessed; the internal product page is never passed off as it.
   */
  shopUrl: string | null;
}

export interface DecodedWishlistShare {
  entries: SharedWishlistEntry[];
  available: SharedWishlistEntry[];
  unavailable: SharedWishlistEntry[];
  /** Unique ids beyond MAX_SHARED_WISHLIST_IDS that were not processed. */
  truncatedCount: number;
}

/**
 * Build the share path from wishlist ids. Only ids that resolve to a real
 * catalogue product are encoded (deduplicated, order preserved), so a stale
 * local id can never leak into a shared link as a fake entry.
 */
export function encodeWishlistSharePath(ids: readonly string[]): string {
  const seen = new Set<string>();
  const real: string[] = [];
  for (const id of ids) {
    if (seen.has(id) || !getProduct(id)) continue;
    seen.add(id);
    real.push(encodeURIComponent(id));
    if (real.length >= MAX_SHARED_WISHLIST_IDS) break;
  }
  return real.length > 0 ? `/wishlist?ids=${real.join(",")}` : "/wishlist";
}

/** Absolute share URL for `origin` (e.g. `window.location.origin`). */
export function encodeWishlistShareUrl(origin: string, ids: readonly string[]): string {
  return `${origin.replace(/\/+$/, "")}${encodeWishlistSharePath(ids)}`;
}

function decodeToken(token: string): string {
  // `useSearchParams()` already percent-decodes once; a link pasted through
  // another layer may still carry `%XX`. Decode once more only when it is
  // well-formed, and never throw on a malformed escape.
  if (!token.includes("%")) return token;
  try {
    return decodeURIComponent(token);
  } catch {
    return token;
  }
}

/**
 * Decode a `?ids=` value (comma-separated; pass `searchParams.getAll("ids")`
 * joined, or a single value) back into wishlist entries, preserving order
 * and deduplicating. Unknown/removed ids stay in the list as unavailable.
 * Control characters are stripped and ids length-capped before display.
 */
export function decodeWishlistShare(raw: string | null | undefined): DecodedWishlistShare {
  const empty: DecodedWishlistShare = {
    entries: [],
    available: [],
    unavailable: [],
    truncatedCount: 0,
  };
  if (raw === null || raw === undefined) return empty;

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const part of raw.split(",")) {
    // Strip control + bidi/format characters (display spoofing in the
    // Unavailable card), then truncate BEFORE dedupe so two ids differing
    // only past the cap cannot render as duplicate entries.
    const id = decodeToken(part.trim())
      .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, "")
      .trim()
      .slice(0, MAX_PRODUCT_ID_LENGTH);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    unique.push(id);
  }

  const kept = unique.slice(0, MAX_SHARED_WISHLIST_IDS);
  const entries: SharedWishlistEntry[] = kept.map((id) => {
    const source = resolveProductSource(id);
    return {
      id,
      product: source.product,
      available: source.product !== null,
      productHref: source.productHref,
      shopUrl: source.originalListingUrl,
    };
  });
  return {
    entries,
    available: entries.filter((e) => e.available),
    unavailable: entries.filter((e) => !e.available),
    truncatedCount: unique.length - kept.length,
  };
}
