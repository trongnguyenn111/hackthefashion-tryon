import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { PRODUCTS } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";

/**
 * Every indexable route (TryOn r10 audit): home, shop, lookbook,
 * outfit-builder, style-finder, demo, before-after, about, faq and one
 * entry per catalogue product.
 *
 * Deliberately excluded, each with `noindex` on the page itself:
 * /my-tryons, /compare, /wishlist (personal, localStorage-only — empty
 * for a crawler) and /offline (service-worker fallback).
 *
 * No `lastModified`: there is no per-route change timestamp to report,
 * and stamping "now" on every generation would claim a freshness we
 * cannot back up.
 */
const STATIC_ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/shop", priority: 0.9, changeFrequency: "weekly" },
  { path: "/lookbook", priority: 0.8, changeFrequency: "weekly" },
  { path: "/demo", priority: 0.8, changeFrequency: "weekly" },
  { path: "/before-after", priority: 0.8, changeFrequency: "weekly" },
  { path: "/outfit-builder", priority: 0.7, changeFrequency: "weekly" },
  { path: "/style-finder", priority: 0.7, changeFrequency: "weekly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");

  return [
    ...STATIC_ROUTES.map(({ path, priority, changeFrequency }) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency,
      priority,
    })),
    ...PRODUCTS.map((product) => ({
      url: `${SITE_URL}/product/${product.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
