import type { Metadata } from "next";
import { PRODUCTS } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

// The shop page is a client component, so its metadata lives here.
// The piece count is read from the real catalogue — never hard-coded.
export const metadata: Metadata = pageMetadata({
  title: "Shop — try every piece on with AI · Velvet & Thread",
  description: `Browse all ${PRODUCTS.length} catalogue pieces, each with its own AI virtual fitting room. Try it on with your own photo, check your size, then decide — no guessing.`,
  path: "/shop",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
