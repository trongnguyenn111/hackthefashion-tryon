"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, type Product } from "@/lib/products";

export interface CartItem {
  productId: string;
  size: string;
  qty: number;
}

export interface CartLine extends CartItem {
  product: Product;
  lineTotal: number;
}

const STORAGE_KEY = "vt-cart-v1";

/** Default size for a quick-add: "M" when sold, else the middle of the size run. */
export function defaultSizeFor(product: Product): string {
  if (product.sizes.includes("M")) return "M";
  return product.sizes[Math.floor(product.sizes.length / 2)] ?? "";
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, size?: string) => void;
  addLook: (productIds: string[]) => void;
  removeItem: (productId: string, size: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
  lastAddedAt: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitial(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i): i is CartItem => {
      if (!i || typeof i !== "object") return false;
      const item = i as Partial<CartItem>;
      const p = typeof item.productId === "string" ? getProduct(item.productId) : undefined;
      return Boolean(
        p &&
          typeof item.size === "string" &&
          p.sizes.includes(item.size) &&
          typeof item.qty === "number" &&
          Number.isInteger(item.qty) &&
          item.qty > 0,
      );
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Load persisted cart once on mount. Deliberately a mount effect (not a
    // lazy initializer) so server render and first client paint agree (empty
    // cart) and hydration never mismatches on the badge count.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadInitial());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((product: Product, size?: string) => {
    const s = size ?? defaultSizeFor(product);
    setItems((prev) => {
      const i = prev.findIndex((x) => x.productId === product.id && x.size === s);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [...prev, { productId: product.id, size: s, qty: 1 }];
    });
    setLastAddedAt(Date.now());
    setIsOpen(true);
  }, []);

  const addLook = useCallback((productIds: string[]) => {
    productIds.forEach((id) => {
      const p = getProduct(id);
      if (p) addItem(p);
    });
  }, [addItem]);

  const removeItem = useCallback((productId: string, size: string) => {
    setItems((prev) => prev.filter((x) => !(x.productId === productId && x.size === size)));
  }, []);

  const setQty = useCallback((productId: string, size: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((x) => !(x.productId === productId && x.size === size))
        : prev.map((x) => (x.productId === productId && x.size === size ? { ...x, qty } : x)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = items
      .map((i) => {
        const product = getProduct(i.productId);
        if (!product) return null;
        return { ...i, product, lineTotal: product.price * i.qty };
      })
      .filter((l): l is CartLine => l !== null);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.lineTotal, 0),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      addLook,
      removeItem,
      setQty,
      clear,
      lastAddedAt,
    };
  }, [items, isOpen, addItem, addLook, removeItem, setQty, clear, lastAddedAt]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
