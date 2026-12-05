"use client";

import { useEffect } from "react";

const STORAGE_KEY = "vt-recently-viewed-v1";
const MAX_ITEMS = 8;

/** Record a product view for "Recently viewed" (localStorage, no account). */
export function recordView(productId: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const list = (Array.isArray(parsed) ? parsed : []).filter(
      (id): id is string => typeof id === "string",
    );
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
    return parsed.filter((id): id is string => typeof id === "string");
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
