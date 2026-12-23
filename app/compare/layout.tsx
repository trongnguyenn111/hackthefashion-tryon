import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The compare page is a client component, so its metadata lives here.
// It shows only pieces saved on this device: noindex (and excluded from
// the sitemap), while the social card still works when the link is shared.
export const metadata: Metadata = pageMetadata({
  title: "Compare pieces side by side · Velvet & Thread",
  description:
    "Compare catalogue pieces you saved on this device — price, fit, fabric and size guidance side by side, then try each one on with AI.",
  path: "/compare",
  robots: { index: false, follow: true },
});

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
