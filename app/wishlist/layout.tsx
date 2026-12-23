import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The wishlist page is a client component, so its metadata lives here.
// A wishlist lives on this device (shared links carry piece ids only):
// noindex and excluded from the sitemap, social card still works.
export const metadata: Metadata = pageMetadata({
  title: "Wishlist — pieces you saved · Velvet & Thread",
  description:
    "Your saved Velvet & Thread pieces, kept on this device. Share a wishlist link that carries piece ids only — no account, no personal data.",
  path: "/wishlist",
  robots: { index: false, follow: true },
});

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
