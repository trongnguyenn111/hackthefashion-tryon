"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import CompareBar from "@/components/CompareBar";
import { useCompare } from "@/lib/compare";
import { CATEGORIES, OCCASIONS, PRODUCTS, type Category, type Occasion } from "@/lib/products";
import { COLOR_FAMILIES } from "@/lib/colorFamilies";
import { formatPrice } from "@/lib/formatPrice";
import {
  CATALOGUE_SOURCES,
  PRICE_BOUNDS,
  PRICE_RANGES,
  SORTS,
  VERIFIED_SOURCE_COUNT,
  categoryCount,
  filterCatalogue,
  isPriceRangeId,
  isSortKey,
  parsePriceBound,
  type SortKey,
} from "@/lib/catalogueFilter";

const PAGE_SIZE = 12;

const LETTER_SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

function compareSizes(a: string, b: string): number {
  const aLetter = LETTER_SIZE_ORDER.indexOf(a);
  const bLetter = LETTER_SIZE_ORDER.indexOf(b);
  if (aLetter !== -1 || bLetter !== -1) {
    if (aLetter === -1) return 1;
    if (bLetter === -1) return -1;
    return aLetter - bLetter;
  }
  const aNum = Number(a);
  const bNum = Number(b);
  const aIsNum = a.trim() !== "" && !Number.isNaN(aNum);
  const bIsNum = b.trim() !== "" && !Number.isNaN(bNum);
  if (aIsNum || bIsNum) {
    if (!aIsNum) return 1;
    if (!bIsNum) return -1;
    return aNum - bNum;
  }
  return a.localeCompare(b);
}

const ALL_SIZES: string[] = Array.from(new Set(PRODUCTS.flatMap((p) => p.sizes))).sort(compareSizes);

const ALL_BRANDS: { brand: string; count: number }[] = (() => {
  const counts = new Map<string, number>();
  for (const p of PRODUCTS) {
    counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
})();

function ShopInner() {
  const params = useSearchParams();
  const initialCategory = params.get("category");
  const initialOccasion = params.get("occasion");
  const [category, setCategory] = useState<"All" | Category>(
    initialCategory && (CATEGORIES as string[]).includes(initialCategory)
      ? (initialCategory as Category)
      : "All",
  );
  const [occasion, setOccasion] = useState<"All" | Occasion>(
    initialOccasion && (OCCASIONS as { id: string }[]).some((o) => o.id === initialOccasion)
      ? (initialOccasion as Occasion)
      : "All",
  );
  const [query, setQuery] = useState(params.get("q") ?? "");
  const initialSort = params.get("sort");
  const [sort, setSort] = useState<SortKey>(isSortKey(initialSort) ? initialSort : "featured");
  const initialPriceRange = params.get("price");
  const [priceRange, setPriceRange] = useState<string>(
    isPriceRangeId(initialPriceRange) ? initialPriceRange : "all",
  );
  const [minPrice, setMinPrice] = useState<string>(params.get("min") ?? "");
  const [maxPrice, setMaxPrice] = useState<string>(params.get("max") ?? "");
  const initialBrand = params.get("brand");
  const [brand, setBrand] = useState<string>(
    initialBrand && ALL_BRANDS.some((b) => b.brand === initialBrand) ? initialBrand : "all",
  );
  const initialSize = params.get("size");
  const [size, setSize] = useState<string>(
    initialSize && ALL_SIZES.includes(initialSize) ? initialSize : "all",
  );
  // Shop source = verified original-listing hostname only (see
  // lib/catalogueFilter.ts); pieces without one are "Source unavailable".
  const initialSource = params.get("source");
  const [source, setSource] = useState<string>(
    initialSource && CATALOGUE_SOURCES.some((s) => s.id === initialSource)
      ? initialSource
      : "all",
  );
  // Colour families (multi-select): a product matches if ANY of its real
  // `colors` falls in ANY selected family.
  const [colorFamilies, setColorFamilies] = useState<string[]>(() => {
    const raw = params.get("colour") ?? params.get("color") ?? "";
    const valid = new Set(COLOR_FAMILIES.map((f) => f.id));
    return raw.split(",").filter((id) => valid.has(id));
  });
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const { count: compareCount } = useCompare();

  const hasActiveFilters =
    category !== "All" ||
    occasion !== "All" ||
    priceRange !== "all" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    brand !== "all" ||
    size !== "all" ||
    source !== "all" ||
    colorFamilies.length > 0 ||
    query !== "";
  const clearFilters = () => {
    setCategory("All");
    setOccasion("All");
    setPriceRange("all");
    setMinPrice("");
    setMaxPrice("");
    setBrand("all");
    setSize("all");
    setSource("all");
    setColorFamilies([]);
    setQuery("");
    setSort("featured");
    setVisibleCount(PAGE_SIZE);
  };

  // Keep the URL shareable: every active search/filter/sort is reflected in
  // the query string (defaults omitted) via replaceState, so a copied link
  // restores the exact same view without adding history entries per keystroke.
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim() !== "") next.set("q", query);
    if (category !== "All") next.set("category", category);
    if (occasion !== "All") next.set("occasion", occasion);
    if (sort !== "featured") next.set("sort", sort);
    if (priceRange !== "all") next.set("price", priceRange);
    if (minPrice.trim() !== "") next.set("min", minPrice.trim());
    if (maxPrice.trim() !== "") next.set("max", maxPrice.trim());
    if (brand !== "all") next.set("brand", brand);
    if (size !== "all") next.set("size", size);
    if (source !== "all") next.set("source", source);
    if (colorFamilies.length > 0) next.set("colour", colorFamilies.join(","));
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `/shop?${qs}` : "/shop");
  }, [query, category, occasion, sort, priceRange, minPrice, maxPrice, brand, size, source, colorFamilies]);

  const minVal = parsePriceBound(minPrice);
  const maxVal = parsePriceBound(maxPrice);
  const priceBoundsInverted = minVal !== null && maxVal !== null && minVal > maxVal;

  const filtered = useMemo(
    () =>
      filterCatalogue(PRODUCTS, {
        query,
        category,
        occasion,
        priceRange,
        minPrice,
        maxPrice,
        brand,
        size,
        source,
        colorFamilies,
        sort,
      }),
    [category, occasion, query, sort, priceRange, minPrice, maxPrice, brand, size, source, colorFamilies],
  );

  const toggleColorFamily = (id: string) => {
    setColorFamilies((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setVisibleCount(PAGE_SIZE);
  };

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visible.length < filtered.length;

  return (
    <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${compareCount > 0 ? "pt-10 pb-28" : "py-10"}`}>
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Shop</h1>
      <p className="mt-2 max-w-2xl text-ink/65">
        Every item has a virtual fitting room on its page. Try it on with your own photo, check your
        size, then decide — no guessing, no returns roulette.
      </p>
      <p className="mt-2 max-w-2xl text-sm text-ink/65">
        {PRODUCTS.length} catalogue pieces, list prices {formatPrice(PRICE_BOUNDS.min)}–
        {formatPrice(PRICE_BOUNDS.max)}. Only {VERIFIED_SOURCE_COUNT} of {PRODUCTS.length} carry a
        verified original-listing link — filter by shop source below; the rest are labelled Source
        unavailable rather than guessed from brand or photo.
      </p>

      {/* Occasions */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Shop by occasion">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/65">Occasion:</span>
        {(["All", ...OCCASIONS.map((o) => o.id)] as ("All" | Occasion)[]).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={occasion === o}
            onClick={() => {
              setOccasion(o);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              occasion === o ? "bg-accent text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-accent"
            }`}
          >
            {o === "All" ? "All occasions" : o}
          </button>
        ))}
      </div>

      {/* Categories */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => {
              setCategory(c);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              category === c ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-ink"
            }`}
          >
            {c}{" "}
            <span className={category === c ? "text-white/70" : "text-ink/65"}>
              ({categoryCount(c)})
            </span>
          </button>
        ))}
      </div>

      {/* Colour families — derived from each product's real `colors` */}
      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by colour">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/65">Colour:</span>
        {COLOR_FAMILIES.map((f) => {
          const selected = colorFamilies.includes(f.id);
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={selected}
              aria-label={`${f.label} (${f.count})`}
              title={`${f.label}: ${f.names.join(", ")}`}
              data-color-family={f.id}
              onClick={() => toggleColorFamily(f.id)}
              className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-xs font-semibold transition ${
                selected ? "bg-ink text-white ring-2 ring-accent" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-ink"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 shrink-0 rounded-full ring-1 ring-ink/20"
                style={{ background: f.swatch }}
              />
              {f.label}
              <span className={selected ? "text-white/70" : "text-ink/65"}>({f.count})</span>
            </button>
          );
        })}
        {colorFamilies.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setColorFamilies([]);
              setVisibleCount(PAGE_SIZE);
            }}
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-accent hover:underline"
          >
            Clear colours
          </button>
        )}
      </div>

      {/* Search / sort / price / size */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <input
            type="search"
            aria-label="Search styles by name, brand, category, fabric, colour or shop source"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search name, brand, fabric, colour, source…"
            className="w-full rounded-full border border-ink/15 bg-white py-2 pl-4 pr-9 text-sm outline-none focus:border-accent"
          />
          {query !== "" && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setVisibleCount(PAGE_SIZE);
              }}
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink/65 transition hover:bg-ink/5 hover:text-ink"
            >
              ×
            </button>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm text-ink/65">
          Sort
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Sort products"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/65">
          Price
          <select
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by price"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label} ({r.count})
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1.5 text-sm text-ink/65">
          <input
            type="number"
            min={0}
            aria-label="Minimum price"
            placeholder="Min $"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="w-24 rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          />
          <span aria-hidden="true">–</span>
          <input
            type="number"
            min={0}
            aria-label="Maximum price"
            placeholder="Max $"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="w-24 rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink/65">
          Brand
          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by brand"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            <option value="all">All brands</option>
            {ALL_BRANDS.map((b) => (
              <option key={b.brand} value={b.brand}>
                {b.brand} ({b.count})
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/65">
          Shop source
          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by verified shop source"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            <option value="all">All sources ({PRODUCTS.length})</option>
            {CATALOGUE_SOURCES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({s.count})
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/65">
          My size
          <select
            value={size}
            onChange={(e) => {
              setSize(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by size"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            <option value="all">All sizes</option>
            {ALL_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <span className="ml-auto text-sm text-ink/65" aria-live="polite">
          {filtered.length} of {PRODUCTS.length} styles
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent"
          >
            Clear all filters ×
          </button>
        )}
      </div>

      {priceBoundsInverted && minVal !== null && maxVal !== null && (
        <p role="alert" className="mt-3 text-sm font-medium text-accent">
          Minimum price {formatPrice(minVal)} is higher than maximum price {formatPrice(maxVal)} —
          no piece can match both. Lower the minimum or raise the maximum.
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-3xl bg-white p-8 text-center ring-1 ring-ink/10">
          <p className="text-ink/65">
            Nothing matches that combination yet. Try another word, category, colour, price range
            or shop source — only {VERIFIED_SOURCE_COUNT} of {PRODUCTS.length} pieces have a
            verified original listing.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent"
            >
              Clear all filters ×
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-sm text-ink/65" aria-live="polite">
              Showing {visible.length} of {filtered.length} styles
            </p>
            {hasMore && (
              <button
                type="button"
                aria-label="Load more products"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:bg-ink hover:text-white"
              >
                Load more
              </button>
            )}
          </div>
        </>
      )}
      <CompareBar />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Shop</h1>
          <p className="mt-2 text-ink/65">Loading styles…</p>
        </div>
      }
    >
      <ShopInner />
    </Suspense>
  );
}
