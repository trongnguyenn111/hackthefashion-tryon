"use client";

import { useEffect } from "react";
import { getProduct } from "@/lib/products";

const STORAGE_KEY = "vt-recently-viewed-v1";
const MAX_ITEMS = 8;

/** Record a product view for "Recently viewed" (localStorage, no account). */
export function recordView(productId: string) {
  try {
    if (!getProduct(productId)) return;
    const list = readRecentViews();
    const next = [productId, ...list.filter((id) => id !== productId)].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function readRecentViews(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of parsed) {
      if (typeof id !== "string" || seen.has(id) || !getProduct(id)) continue;
      seen.add(id);
      out.push(id);
      if (out.length >= MAX_ITEMS) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** Mount-only effect that records the current product page view. */
export default function RecordView({ productId }: { productId: string }) {
  useEffect(() => {
    recordView(productId);
  }, [productId]);
  return null;
}
