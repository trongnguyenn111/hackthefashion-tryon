"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, type Product } from "@/lib/products";

const STORAGE_KEY = "vt-wishlist-v1";

interface WishlistContextValue {
  ids: string[];
  products: Product[];
  count: number;
  isWished: (id: string) => boolean;
  toggle: (id: string) => void;
  addMany: (ids: string[]) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function loadInitial(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((id): id is string => {
      if (typeof id !== "string" || seen.has(id) || !getProduct(id)) return false;
      seen.add(id);
      return true;
    });
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Mount effect (not a lazy initializer) so server render and first
    // client paint agree (empty wishlist) and hydration never mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIds(loadInitial());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage full/blocked (private mode): wishlist still works this visit.
    }
  }, [ids, hydrated]);

  const toggle = useCallback((id: string) => {
    if (!getProduct(id)) return;
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);
  const addMany = useCallback((incoming: string[]) => {
    setIds((prev) => {
      const seen = new Set(prev);
      const next = [...prev];
      for (const id of incoming) {
        if (!seen.has(id) && getProduct(id)) {
          seen.add(id);
          next.push(id);
        }
      }
      return next;
    });
  }, []);
  const remove = useCallback((id: string) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);
  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<WishlistContextValue>(() => {
    const products = ids.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
    return {
      ids,
      products,
      count: products.length,
      isWished: (id: string) => ids.includes(id),
      toggle,
      addMany,
      remove,
      clear,
    };
  }, [ids, toggle, addMany, remove, clear]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
