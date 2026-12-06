// Style Finder — matches an occasion + the shopper's OWN weather pick
// (Cold / Mild / Warm — a user choice, never a live forecast) to looks and
// single pieces from the catalogue.
//
// Honesty rule: nothing here adds new product data. Every decision and
// every "reason" string is derived from fields that already exist on each
// product — `category`, `fabric` and `name` — plus the existing
// occasionsFor() / lookOccasions() helpers.

import {
  LOOKS,
  PRODUCTS,
  getProduct,
  lookOccasions,
  occasionsFor,
  type Look,
  type Occasion,
  type Product,
} from "@/lib/products";

export type WeatherPick = "Cold" | "Mild" | "Warm";

export const WEATHER_PICKS: { id: WeatherPick; label: string; hint: string }[] = [
  { id: "Cold", label: "Cold", hint: "Outerwear & knits first" },
  { id: "Mild", label: "Mild", hint: "One light layer, no heavy insulation" },
  { id: "Warm", label: "Warm", hint: "No outerwear, no knits" },
];

/** How a product layers, read from its real category + fabric + name. */
export type Layer = "insulated-outer" | "light-outer" | "knit" | "base";

// Insulating materials/cuts that appear in the catalogue's own fabric/name text.
const INSULATED_RE = /faux fur|shearling|down alternative|puffer|wool|coat|cape/i;
// Knit materials/cuts that appear in the catalogue's own fabric/name text (Tops only).
const KNIT_RE = /knit|cashmere|merino|fleece|sweater|turtleneck|cable/i;

export function layerOf(p: Product): Layer {
  const hay = `${p.name} ${p.fabric}`;
  if (p.category === "Outerwear") return INSULATED_RE.test(hay) ? "insulated-outer" : "light-outer";
  if (p.category === "Tops" && KNIT_RE.test(hay)) return "knit";
  return "base";
}

/** Does a single product fit the weather pick? */
export function productFitsWeather(p: Product, w: WeatherPick): boolean {
  const layer = layerOf(p);
  if (w === "Cold") return layer !== "base";
  if (w === "Warm") return layer === "base";
  return layer !== "insulated-outer"; // Mild
}

/** Does a look fit the weather pick? */
export function lookFitsWeather(products: Product[], w: WeatherPick): boolean {
  const layers = products.map(layerOf);
  if (w === "Cold") return layers.some((l) => l !== "base");
  if (w === "Warm") return layers.every((l) => l === "base");
  return !layers.includes("insulated-outer"); // Mild
}

/** Ranking score — higher = better fit for the pick (used only to order matches). */
function weatherScore(layers: Layer[], w: WeatherPick): number {
  if (w === "Cold") {
    return layers.reduce(
      (s, l) => s + (l === "insulated-outer" ? 3 : l === "knit" ? 2 : l === "light-outer" ? 1 : 0),
      0,
    );
  }
  if (w === "Mild") return layers.some((l) => l === "knit" || l === "light-outer") ? 1 : 0;
  return 0;
}

// Material phrases, in priority order — the first one found in a product's
// `fabric` text is quoted back (as written there) in the reason line.
const MATERIAL_RE: RegExp[] = [
  /faux fur/i,
  /shearling/i,
  /down alternative/i,
  /cashmere/i,
  /fleece/i,
  /cable knit|rib knit|ribbed knit|stripe knit|brushed knit|fine-gauge knit|knit/i,
  /wool-blend|wool/i,
  /suede/i,
  /lambskin leather|full-grain leather|leather/i,
  /satin/i,
  /sequin/i,
  /velvet/i,
  /silk-blend|silk/i,
  /denim/i,
  /palm leaf/i,
  /jersey/i,
  /cotton/i,
  /crepe/i,
];

/** Short material label quoted from the product's real `fabric` field. */
export function materialOf(p: Product): string {
  for (const re of MATERIAL_RE) {
    const m = p.fabric.match(re);
    if (m) return m[0].toLowerCase();
  }
  return p.fabric.split(",")[0].toLowerCase();
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function uniq(xs: string[]): string[] {
  return [...new Set(xs)];
}

const CATEGORY_NOUN: Record<Product["category"], string> = {
  Tops: "top",
  Dresses: "dress",
  Outerwear: "outerwear",
  Bottoms: "bottoms",
  Shoes: "shoes",
  Accessories: "accessory",
};

/** Reason line for a single piece — category + fabric + weather pick. */
export function productReason(p: Product, w: WeatherPick): string {
  const mat = capitalise(materialOf(p));
  const noun = CATEGORY_NOUN[p.category];
  const layer = layerOf(p);
  if (w === "Cold") {
    if (layer === "insulated-outer") return `${mat} ${noun} — an insulating outer layer for cold days`;
    if (layer === "knit") return `${mat} ${noun} — a warm knit layer for cold days`;
    return `${mat} ${noun} — an extra outer layer for cold days`;
  }
  if (w === "Mild") {
    if (layer === "knit") return `${mat} ${noun} — a knit layer, no heavy coat needed on mild days`;
    if (layer === "light-outer") return `${mat} ${noun} — a jacket without insulation, for mild days`;
    return `${mat} ${noun} — no heavy layering needed on mild days`;
  }
  return `${mat} ${noun} — no outerwear or knit, fits a warm-weather pick`;
}

/** Reason for a fallback piece that matches the occasion but not the weather pick. */
function closestReason(p: Product, occasion: Occasion, w: WeatherPick): string {
  return `${capitalise(materialOf(p))} ${CATEGORY_NOUN[p.category]} — suits ${occasion}; closest piece, not an exact ${w.toLowerCase()}-weather match`;
}

/** Reason line for a look — summarises the layering of its real pieces. */
export function lookReason(products: Product[], w: WeatherPick): string {
  if (w === "Cold") {
    const warm = products.filter((p) => layerOf(p) === "insulated-outer" || layerOf(p) === "knit");
    if (warm.length > 0) {
      const mats = uniq(warm.map(materialOf));
      return `${capitalise(mats.join(" + "))} — warm ${warm.length > 1 ? "layers" : "layer"} for cold days`;
    }
    const outer = products.filter((p) => layerOf(p) === "light-outer");
    const mats = uniq(outer.map(materialOf));
    return `${capitalise(mats.join(" + "))} jacket — an extra outer layer (not insulated) for cold days`;
  }
  if (w === "Mild") {
    const layer = products.filter((p) => layerOf(p) === "knit" || layerOf(p) === "light-outer");
    if (layer.length > 0) {
      const mats = uniq(layer.map(materialOf));
      return `${capitalise(mats.join(" + "))} — ${layer.length > 1 ? "light layers" : "one light layer"}, no heavy insulation, for mild days`;
    }
    const mats = uniq(products.map(materialOf)).slice(0, 2);
    return `${capitalise(mats.join(" + "))} — no heavy layering, for mild days`;
  }
  const mats = uniq(products.map(materialOf)).slice(0, 2);
  return `${capitalise(mats.join(" + "))} — no outerwear or knits, fits a warm-weather pick`;
}

export function lookProducts(look: Look): Product[] {
  return look.productIds.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
}

export interface LookMatch {
  look: Look;
  products: Product[];
  reason: string;
}

export interface ItemMatch {
  product: Product;
  reason: string;
  /** false = matches the occasion only (closest piece, not the weather pick). */
  exact: boolean;
}

export interface StyleFinderResult {
  looks: LookMatch[];
  items: ItemMatch[];
  /** True when no look matches occasion + weather (items are then the closest matches). */
  noExactLook: boolean;
}

export function findStyle(occasion: Occasion, weather: WeatherPick, itemCount = 3): StyleFinderResult {
  const looks: LookMatch[] = LOOKS.map((look) => ({ look, products: lookProducts(look) }))
    .filter(({ look, products }) => lookOccasions(look).includes(occasion) && lookFitsWeather(products, weather))
    .map(({ look, products }) => ({
      look,
      products,
      reason: lookReason(products, weather),
      score: weatherScore(products.map(layerOf), weather),
    }))
    .sort((a, b) => b.score - a.score) // stable: ties keep lookbook order
    .map(({ look, products, reason }) => ({ look, products, reason }));

  // Single pieces: occasion + weather match; prefer pieces not already shown
  // inside the suggested looks, so the extra picks add something new.
  const inLooks = new Set(looks.flatMap((l) => l.look.productIds));
  const candidates = PRODUCTS.filter((p) => occasionsFor(p).includes(occasion) && productFitsWeather(p, weather))
    .map((p) => ({ p, score: weatherScore([layerOf(p)], weather) }))
    .sort(
      (a, b) =>
        Number(inLooks.has(a.p.id)) - Number(inLooks.has(b.p.id)) ||
        b.score - a.score ||
        (b.p.rating ?? 0) - (a.p.rating ?? 0) ||
        (b.p.reviews ?? 0) - (a.p.reviews ?? 0),
    );
  const items: ItemMatch[] = candidates
    .slice(0, itemCount)
    .map(({ p }) => ({ product: p, reason: productReason(p, weather), exact: true }));

  // Fewer than `itemCount` pieces fit occasion + weather: top up with the
  // closest pieces — the occasion's own pieces, clearly labelled as NOT an
  // exact weather match.
  if (items.length < itemCount) {
    const taken = new Set(items.map((i) => i.product.id));
    const closest = PRODUCTS.filter((p) => !taken.has(p.id) && occasionsFor(p).includes(occasion))
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0))
      .slice(0, itemCount - items.length);
    for (const p of closest) items.push({ product: p, reason: closestReason(p, occasion, weather), exact: false });
  }

  return { looks, items, noExactLook: looks.length === 0 };
}
