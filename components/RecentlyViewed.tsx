"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProduct } from "@/lib/products";
import { readRecentViews } from "@/components/RecordView";
import { useLanguage } from "@/lib/i18n";

/** "Recently viewed" row for the homepage (localStorage, no account). */
export default function RecentlyViewed() {
  const [ids, setIds] = useState<string[] | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    // Mount effect: read persisted views once so server render and first
    // client paint agree (empty) and hydration never mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIds(readRecentViews());
  }, []);

  if (!ids || ids.length === 0) return null;
  const products = ids.map((id) => getProduct(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (products.length < 2) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {t("home.recentTitle")}
          </h2>
          <p className="mt-1 text-ink/65">{t("home.recentSub")}</p>
        </div>
        <Link href="/shop" className="shrink-0 text-sm font-semibold text-accent hover:underline">
          {t("home.viewAll")}
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {products.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
