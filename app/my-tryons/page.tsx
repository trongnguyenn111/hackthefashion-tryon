import type { Metadata } from "next";
import MyTryOnsClient from "@/components/MyTryOnsClient";

const TITLE = "My Try-Ons — Local Try-On History & Comparison · Velvet & Thread";
const DESCRIPTION =
  "Review, enlarge, download, share, and compare your virtual try-on results side by side. History and compact derived result thumbnails stay in your browser's localStorage on this device — no account or database. Live AI result images are hosted by Clothsy.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/my-tryons" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/my-tryons",
  },
};

export default function MyTryOnsPage() {
  return <MyTryOnsClient />;
}
