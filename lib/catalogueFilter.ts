import { COLOR_FAMILIES, productInFamily } from "./colorFamilies";
import { formatPrice } from "./formatPrice";
import {
  PRODUCTS,
  occasionsFor,
  type Category,
  type Occasion,
  type Product,
} from "./products";

/**
 * Catalogue search / filter / sort (TryOn r11, Muse Spark).
 *
 * Everything here is derived from the real catalogue fields — nothing is
 * invented:
 * - Prices are the catalogue `price` values as recorded (see the header of
 *   lib/products.ts); the bounds and bucket counts below are computed from
 *   them, never hard-coded.
 * - "Shop source" means ONLY a verified original-listing `shopUrl` on the
 *   catalogue entry, grouped by that URL's own hostname. Brand, photo host
 *   and image CDN are never treated as the shop a piece came from; pieces
 *   without a verified listing are grouped honestly as
 *   "Source unavailable".
 * - Search matches only text that exists on the entry (name, brand,
 *   category, blurb, fabric, colours, sizes, fit, badge, its real price,
 *   and its verified source label/host where one exists).
 */

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "name";

export const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
  { id: "name", label: "Name A–Z" },
];

export function isSortKey(value: string | null): value is SortKey {
  return SORTS.some((s) => s.id === value);
}

/* ------------------------------------------------------------------ */
/* Shop source — verified `shopUrl` hostname only                      */
/* ------------------------------------------------------------------ */

export const SOURCE_UNAVAILABLE_ID = "unavailable";

export interface ShopSource {
  /** Hostname without a leading "www.", or SOURCE_UNAVAILABLE_ID. */
  id: string;
  /** Display label, e.g. "Shopee (shopee.vn)" or "Source unavailable". */
  label: string;
  /** Verified listing hostname, or null when there is no verified listing. */
  host: string | null;
}

/** Display names for hostnames that actually occur in the catalogue. */
const SOURCE_DISPLAY_NAMES: Record<string, string> = {
  "shopee.vn": "Shopee",
  "amazon.com": "Amazon",
};

/**
 * The shop source of one piece. Only a well-formed https `shopUrl` with no
 * embedded credentials counts (same rule as lib/productSource.ts); anything
 * else is "Source unavailable" rather than a guessed shop.
 */
export function shopSourceOf(product: Product): ShopSource {
  if (product.shopUrl) {
    try {
      const parsed = new URL(product.shopUrl);
      if (parsed.protocol === "https:" && parsed.hostname && !parsed.username && !parsed.password) {
        const host = parsed.hostname.replace(/^www\./, "");
        const name = SOURCE_DISPLAY_NAMES[host];
        return { id: host, label: name ? `${name} (${host})` : host, host };
      }
    } catch {
      // Fall through to unavailable — an unparseable URL is not a source.
    }
  }
  return { id: SOURCE_UNAVAILABLE_ID, label: "Source unavailable", host: null };
}

export interface ShopSourceOption extends ShopSource {
  count: number;
}

/** Every source present in the catalogue, with real counts, verified first. */
export const CATALOGUE_SOURCES: ShopSourceOption[] = (() => {
  const byId = new Map<string, ShopSourceOption>();
  for (const p of PRODUCTS) {
    const source = shopSourceOf(p);
    const existing = byId.get(source.id);
    if (existing) existing.count += 1;
    else byId.set(source.id, { ...source, count: 1 });
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (a.id === SOURCE_UNAVAILABLE_ID) return 1;
    if (b.id === SOURCE_UNAVAILABLE_ID) return -1;
    return b.count - a.count || a.label.localeCompare(b.label);
  });
})();

export const VERIFIED_SOURCE_COUNT = PRODUCTS.filter((p) => shopSourceOf(p).host !== null).length;

/* ------------------------------------------------------------------ */
/* Price — real catalogue bounds and buckets                           */
/* ------------------------------------------------------------------ */

export const PRICE_BOUNDS = {
  min: Math.min(...PRODUCTS.map((p) => p.price)),
  max: Math.max(...PRODUCTS.map((p) => p.price)),
};

export interface PriceRange {
  id: string;
  label: string;
  test: (price: number) => boolean;
  /** How many catalogue pieces fall in this bucket (computed, not typed). */
  count: number;
}

const PRICE_RANGE_DEFS: Omit<PriceRange, "count">[] = [
  { id: "all", label: "All prices", test: () => true },
  { id: "under-50", label: "Under $50", test: (p) => p < 50 },
  { id: "50-100", label: "$50 – $100", test: (p) => p >= 50 && p <= 100 },
  { id: "over-100", label: "Over $100", test: (p) => p > 100 },
];

export const PRICE_RANGES: PriceRange[] = PRICE_RANGE_DEFS.map((range) => ({
  ...range,
  count: PRODUCTS.filter((p) => range.test(p.price)).length,
}));

export function isPriceRangeId(value: string | null): value is string {
  return PRICE_RANGES.some((r) => r.id === value);
}

/** Parse a min/max price field: empty/invalid/negative -> null (no bound). */
export function parsePriceBound(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/* ------------------------------------------------------------------ */
/* Category counts                                                     */
/* ------------------------------------------------------------------ */

export function categoryCount(category: "All" | Category): number {
  return category === "All"
    ? PRODUCTS.length
    : PRODUCTS.filter((p) => p.category === category).length;
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

/** Lowercase + strip diacritics so "ao" style queries still match text. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Every searchable word that really exists on this catalogue entry. */
function searchHaystack(product: Product): string {
  const source = shopSourceOf(product);
  return normalizeSearchText(
    [
      product.name,
      product.brand,
      product.category,
      product.blurb,
      product.fabric,
      product.fit,
      product.badge ?? "",
      product.colors.join(" "),
      product.sizes.join(" "),
      // The piece's own real price, so "$32.99" / "32.99" find it.
      formatPrice(product.price),
      String(product.price),
      // Verified source only: "shopee", "amazon.com", or honestly
      // "source unavailable" for pieces with no verified listing.
      source.label,
      source.host ?? "",
    ].join(" "),
  );
}

/**
 * Multi-word search: every word must appear somewhere on the entry, in any
 * order ("brown suede jacket" matches even if the name orders them
 * differently). An empty query matches everything.
 */
export function matchesQuery(product: Product, query: string): boolean {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = searchHaystack(product);
  return tokens.every((token) => haystack.includes(token));
}

/* ------------------------------------------------------------------ */
/* Filter + sort                                                       */
/* ------------------------------------------------------------------ */

export interface CatalogueFilters {
  query: string;
  category: "All" | Category;
  occasion: "All" | Occasion;
  /** Price bucket id from PRICE_RANGES. */
  priceRange: string;
  /** Raw min/max field values; parsed with parsePriceBound. */
  minPrice: string;
  maxPrice: string;
  brand: string; // "all" or an exact catalogue brand
  size: string; // "all" or an exact catalogue size label
  /** "all", a verified source hostname, or SOURCE_UNAVAILABLE_ID. */
  source: string;
  colorFamilies: string[];
  sort: SortKey;
}

export const DEFAULT_FILTERS: CatalogueFilters = {
  query: "",
  category: "All",
  occasion: "All",
  priceRange: "all",
  minPrice: "",
  maxPrice: "",
  brand: "all",
  size: "all",
  source: "all",
  colorFamilies: [],
  sort: "featured",
};

function byNameThenId(a: Product, b: Product): number {
  return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
}

/**
 * Deterministic ordering. Price ties (the catalogue really has three
 * $32.99 pieces) break by name, then id, so low→high and high→low are
 * exact mirrors in price and stable across renders. Unrated pieces sort
 * after rated ones under "Top rated" — no rating is invented for them.
 */
export function sortCatalogue(list: Product[], sort: SortKey): Product[] {
  switch (sort) {
    case "price-asc":
      return [...list].sort((a, b) => a.price - b.price || byNameThenId(a, b));
    case "price-desc":
      return [...list].sort((a, b) => b.price - a.price || byNameThenId(a, b));
    case "rating":
      return [...list].sort((a, b) => {
        if (a.rating === undefined && b.rating === undefined) return byNameThenId(a, b);
        if (a.rating === undefined) return 1;
        if (b.rating === undefined) return -1;
        return b.rating - a.rating || (b.reviews ?? 0) - (a.reviews ?? 0) || byNameThenId(a, b);
      });
    case "name":
      return [...list].sort(byNameThenId);
    default:
      return list;
  }
}

export function filterCatalogue(
  products: Product[],
  filters: CatalogueFilters,
): Product[] {
  const range = PRICE_RANGES.find((r) => r.id === filters.priceRange) ?? PRICE_RANGES[0];
  const minVal = parsePriceBound(filters.minPrice);
  const maxVal = parsePriceBound(filters.maxPrice);
  const list = products.filter((p) => {
    if (filters.category !== "All" && p.category !== filters.category) return false;
    if (filters.occasion !== "All" && !occasionsFor(p).includes(filters.occasion)) return false;
    if (!range.test(p.price)) return false;
    if (minVal !== null && p.price < minVal) return false;
    if (maxVal !== null && p.price > maxVal) return false;
    if (filters.brand !== "all" && p.brand !== filters.brand) return false;
    if (filters.size !== "all" && !p.sizes.includes(filters.size)) return false;
    if (filters.source !== "all" && shopSourceOf(p).id !== filters.source) return false;
    if (
      filters.colorFamilies.length > 0 &&
      !COLOR_FAMILIES.some(
        (f) => filters.colorFamilies.includes(f.id) && productInFamily(p, f),
      )
    ) {
      return false;
    }
    if (!matchesQuery(p, filters.query)) return false;
    return true;
  });
  return sortCatalogue(list, filters.sort);
}
