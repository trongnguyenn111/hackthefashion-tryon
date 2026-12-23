import type { Metadata } from "next";
import { LOOKS } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

// The lookbook page is a client component, so its metadata lives here.
// The look count is read from the real catalogue — never hard-coded.
export const metadata: Metadata = pageMetadata({
  title: "Shoppable Lookbook — styled outfits to try on · Velvet & Thread",
  description: `${LOOKS.length} complete styled outfits, ready to try on piece by piece in the AI fitting room before you shop the whole look.`,
  path: "/lookbook",
});

export default function LookbookLayout({ children }: { children: React.ReactNode }) {
  return children;
}
