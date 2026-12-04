"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/products";

export default function ShopPage() {
  const [category, setCategory] = useState<"All" | Category>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (query && !`${p.name} ${p.blurb} ${p.category}`.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Shop</h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Every item has a virtual fitting room on its page. Try it on with your own photo, check your
        size, then decide — no guessing, no returns roulette.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              category === c ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-ink"
            }`}
          >
            {c}
          </button>
        ))}
        <input
          type="search"
          aria-label="Search styles"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search styles…"
          className="ml-auto w-full rounded-full border border-ink/15 bg-white px-4 py-2 text-sm outline-none focus:border-accent sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 rounded-3xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/10">
          Nothing matches that search yet. Try another word or category.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
