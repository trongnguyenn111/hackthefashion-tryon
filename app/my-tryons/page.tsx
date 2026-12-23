import type { Metadata } from "next";
import MyTryOnsClient from "@/components/MyTryOnsClient";
import { pageMetadata } from "@/lib/seo";

const TITLE = "My Try-Ons — Local Try-On History & Comparison · Velvet & Thread";
const DESCRIPTION =
  "Review, enlarge, download, share, and compare your virtual try-on results side by side. History and compact derived result thumbnails stay in your browser's localStorage on this device — no account or database. Live AI result images are hosted by Clothsy.";

// Personal localStorage history: empty for a crawler, so noindex (and
// excluded from the sitemap) — the social card still works when shared.
export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/my-tryons",
  robots: { index: false, follow: true },
});

export default function MyTryOnsPage() {
  return <MyTryOnsClient />;
}
