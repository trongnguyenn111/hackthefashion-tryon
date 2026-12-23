"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, type Product } from "@/lib/products";

const STORAGE_KEY = "vt-compare-v1";
export const MAX_COMPARE = 3;

interface CompareContextValue {
  ids: string[];
  products: Product[];
  count: number;
  canAdd: boolean;
  isCompared: (id: string) => boolean;
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function loadInitial(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of parsed) {
      if (typeof id === "string" && !seen.has(id) && Boolean(getProduct(id))) {
        seen.add(id);
        out.push(id);
        if (out.length >= MAX_COMPARE) break;
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Mount effect (not a lazy initializer) so server render and first
    // client paint agree (empty compare list) and hydration never mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIds(loadInitial());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage full/blocked (private mode): compare still works this visit.
    }
  }, [ids, hydrated]);

  const toggle = useCallback(
    (id: string): boolean => {
      if (ids.includes(id)) {
        setIds((prev) => prev.filter((x) => x !== id));
        return true;
      }
      if (ids.length >= MAX_COMPARE || !getProduct(id)) {
        return false;
      }
      setIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= MAX_COMPARE) return prev;
        return [...prev, id];
      });
      return true;
    },
    [ids],
  );

  const remove = useCallback((id: string) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<CompareContextValue>(() => {
    const products = ids.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
    const count = products.length;
    return {
      ids,
      products,
      count,
      canAdd: count < MAX_COMPARE,
      isCompared: (id: string) => ids.includes(id),
      toggle,
      remove,
      clear,
    };
  }, [ids, toggle, remove, clear]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside <CompareProvider>");
  return ctx;
}
