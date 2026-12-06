"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import CompareBar from "@/components/CompareBar";
import { useCompare } from "@/lib/compare";
import { CATEGORIES, OCCASIONS, PRODUCTS, occasionsFor, type Category, type Occasion } from "@/lib/products";
import { COLOR_FAMILIES, productInFamily } from "@/lib/colorFamilies";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "name";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
  { id: "name", label: "Name A–Z" },
];

const PRICE_RANGES = [
  { id: "all", label: "All prices", test: () => true },
  { id: "under-50", label: "Under $50", test: (p: number) => p < 50 },
  { id: "50-100", label: "$50 – $100", test: (p: number) => p >= 50 && p <= 100 },
  { id: "over-100", label: "Over $100", test: (p: number) => p > 100 },
] as const;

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
  const [sort, setSort] = useState<SortKey>("featured");
  const [priceRange, setPriceRange] = useState<(typeof PRICE_RANGES)[number]["id"]>("all");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [brand, setBrand] = useState<string>("all");
  const [size, setSize] = useState<string>("all");
  // Colour families (multi-select): a product matches if ANY of its real
  // `colors` falls in ANY selected family.
  const [colorFamilies, setColorFamilies] = useState<string[]>([]);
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
    setColorFamilies([]);
    setQuery("");
    setSort("featured");
    setVisibleCount(PAGE_SIZE);
  };

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRange) ?? PRICE_RANGES[0];
    const minVal = minPrice.trim() !== "" ? Number(minPrice) : null;
    const maxVal = maxPrice.trim() !== "" ? Number(maxPrice) : null;
    const list = PRODUCTS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (occasion !== "All" && !occasionsFor(p).includes(occasion)) return false;
      if (!range.test(p.price)) return false;
      if (minVal !== null && !Number.isNaN(minVal) && p.price < minVal) return false;
      if (maxVal !== null && !Number.isNaN(maxVal) && p.price > maxVal) return false;
      if (brand !== "all" && p.brand !== brand) return false;
      if (size !== "all" && !p.sizes.includes(size)) return false;
      if (
        colorFamilies.length > 0 &&
        !COLOR_FAMILIES.some((f) => colorFamilies.includes(f.id) && productInFamily(p, f))
      ) {
        return false;
      }
      if (
        query &&
        !`${p.name} ${p.blurb} ${p.category} ${p.brand}`.toLowerCase().includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "rating":
        return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0));
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [category, occasion, query, sort, priceRange, minPrice, maxPrice, brand, size, colorFamilies]);

  const toggleColorFamily = (id: string) => {
    setColorFamilies((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setVisibleCount(PAGE_SIZE);
  };

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visible.length < filtered.length;

  return (
    <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${compareCount > 0 ? "pt-10 pb-28" : "py-10"}`}>
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Shop</h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Every item has a virtual fitting room on its page. Try it on with your own photo, check your
        size, then decide — no guessing, no returns roulette.
      </p>

      {/* Occasions */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Shop by occasion">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/50">Occasion:</span>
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
            {c}
          </button>
        ))}
      </div>

      {/* Colour families — derived from each product's real `colors` */}
      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by colour">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/50">Colour:</span>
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
              <span className={selected ? "text-white/70" : "text-ink/45"}>({f.count})</span>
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
        <input
          type="search"
          aria-label="Search styles"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Search styles…"
          className="w-full rounded-full border border-ink/15 bg-white px-4 py-2 text-sm outline-none focus:border-accent sm:w-64"
        />
        <label className="flex items-center gap-2 text-sm text-ink/60">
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
        <label className="flex items-center gap-2 text-sm text-ink/60">
          Price
          <select
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value as (typeof PRICE_RANGES)[number]["id"]);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by price"
            className="rounded-full border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent"
          >
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1.5 text-sm text-ink/60">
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
        <label className="flex items-center gap-2 text-sm text-ink/60">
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
        <label className="flex items-center gap-2 text-sm text-ink/60">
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
        <span className="ml-auto text-sm text-ink/50" aria-live="polite">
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

      {filtered.length === 0 ? (
        <p className="mt-12 rounded-3xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/10">
          Nothing matches that search yet. Try another word, occasion, colour or price range.
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-sm text-ink/60" aria-live="polite">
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
          <p className="mt-2 text-ink/60">Loading styles…</p>
        </div>
      }
    >
      <ShopInner />
    </Suspense>
  );
}
