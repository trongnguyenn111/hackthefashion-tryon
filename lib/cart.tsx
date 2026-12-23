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
/** Per-line quantity cap: a tampered localStorage value must not be able
 * to inflate totals (or render an unbounded cart) on the next visit. */
export const MAX_CART_QTY = 99;
const MAX_CART_LINES = 200;

/**
 * Free-shipping rule for the demo shop (goal-gradient pattern: the cart shows
 * exactly how far the order is from the threshold).
 * Threshold ≈ 1.2× the catalogue's average order value — close enough to feel
 * reachable, high enough to mean something.
 */
export const FREE_SHIPPING_THRESHOLD = 75;
export const SHIPPING_FEE = 8;

/** Default size for a quick-add: "M" when sold, else the middle of the size run. */
export function defaultSizeFor(product: Product): string {
  if (product.sizes.includes("M")) return "M";
  return product.sizes[Math.floor(product.sizes.length / 2)] ?? "";
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** Demo shipping: $8 under the free-shipping threshold, $0 at/above it. */
  shipping: number;
  /** subtotal + shipping. */
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, size?: string) => void;
  addLook: (productIds: string[]) => void;
  removeItem: (productId: string, size: string) => void;
  /** Move a line to another size (merges into the existing line if any). */
  setSize: (productId: string, oldSize: string, newSize: string) => void;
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
    const byKey = new Map<string, CartItem>();
    for (const i of parsed) {
      if (!i || typeof i !== "object") continue;
      const item = i as Partial<CartItem>;
      const p = typeof item.productId === "string" ? getProduct(item.productId) : undefined;
      if (
        !p ||
        typeof item.size !== "string" ||
        !p.sizes.includes(item.size) ||
        typeof item.qty !== "number" ||
        !Number.isInteger(item.qty) ||
        item.qty <= 0
      ) {
        continue;
      }
      const key = `${item.productId}\u0000${item.size}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.qty = Math.min(MAX_CART_QTY, existing.qty + item.qty);
      } else if (byKey.size < MAX_CART_LINES) {
        byKey.set(key, {
          productId: item.productId as string,
          size: item.size,
          qty: Math.min(MAX_CART_QTY, item.qty),
        });
      }
    }
    return [...byKey.values()];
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
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full/blocked (private mode): cart still works this visit.
    }
  }, [items, hydrated]);

  const addItem = useCallback((product: Product, size?: string) => {
    const s = size ?? defaultSizeFor(product);
    setItems((prev) => {
      const i = prev.findIndex((x) => x.productId === product.id && x.size === s);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: Math.min(MAX_CART_QTY, next[i].qty + 1) };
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

  const setSize = useCallback((productId: string, oldSize: string, newSize: string) => {
    if (oldSize === newSize) return;
    setItems((prev) => {
      const line = prev.find((x) => x.productId === productId && x.size === oldSize);
      if (!line) return prev;
      const target = prev.find((x) => x.productId === productId && x.size === newSize);
      if (target) {
        // Merge into the existing line, keeping both lines' positions: the
        // merged line stays where the target was, the old line disappears.
        // (An earlier version moved the changed line to the end of the cart,
        // which made items jump around when shoppers changed a size.)
        return prev
          .filter((x) => !(x.productId === productId && x.size === oldSize))
          .map((x) =>
            x.productId === productId && x.size === newSize
              ? { ...x, qty: Math.min(MAX_CART_QTY, x.qty + line.qty) }
              : x,
          );
      }
      // Replace in place — the line keeps its position in the cart.
      return prev.map((x) =>
        x.productId === productId && x.size === oldSize ? { ...x, size: newSize } : x,
      );
    });
  }, []);

  const setQty = useCallback((productId: string, size: string, qty: number) => {
    setItems((prev) =>
      !Number.isFinite(qty) || qty <= 0
        ? prev.filter((x) => !(x.productId === productId && x.size === size))
        : prev.map((x) =>
            x.productId === productId && x.size === size
              ? { ...x, qty: Math.min(MAX_CART_QTY, Math.floor(qty)) }
              : x,
          ),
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
    const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      addLook,
      removeItem,
      setSize,
      setQty,
      clear,
      lastAddedAt,
    };
  }, [items, isOpen, addItem, addLook, removeItem, setQty, setSize, clear, lastAddedAt]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
