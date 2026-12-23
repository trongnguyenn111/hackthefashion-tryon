"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

/**
 * Cart drawer, loaded on demand (TryOn r14).
 *
 * The drawer renders nothing until the cart is opened, so its code (demo
 * checkout, upsell, undo) does not belong in the initial bundle of every
 * route. It is split into its own chunk, mounted on first open and kept
 * mounted afterwards so drawer state (checkout step, undo timer) behaves
 * exactly as before. On fast connections the chunk is prefetched during
 * idle time so the first open still feels instant; on Save-Data / 2G it
 * is only fetched when the shopper actually opens the cart.
 */
const CartDrawer = dynamic(() => import("@/components/CartDrawer"), {
  ssr: false,
});

export default function LazyCartDrawer() {
  const { isOpen } = useCart();
  const [mounted, setMounted] = useState(false);

  // Mount on first open (adjust-state-during-render pattern; the drawer
  // itself returns null while closed, so keeping it mounted is free).
  if (isOpen && !mounted) setMounted(true);

  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (connection?.saveData || connection?.effectiveType?.includes("2g")) {
      return;
    }
    const preload = () => {
      void import("@/components/CartDrawer");
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preload, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(preload, 1500);
    return () => window.clearTimeout(id);
  }, []);

  if (!mounted) return null;
  return <CartDrawer />;
}
