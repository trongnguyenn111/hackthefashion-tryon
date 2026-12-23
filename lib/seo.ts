import type { Metadata } from "next";

/**
 * Shared SEO constants + per-page metadata builder (TryOn r10).
 *
 * Every main route gets its own title/description, canonical URL, Open
 * Graph card and Twitter card from this one helper, so no page silently
 * inherits the generic home card and the cards cannot drift apart.
 * Client-component pages (shop/lookbook/compare/wishlist) export this
 * from a sibling server `layout.tsx`, since `metadata` cannot be
 * exported from a "use client" module.
 */
export const SITE_URL =
  "https://hackthefashion-tryon-by-nguyentrongnguyen.vercel.app";
export const SITE_NAME = "Velvet & Thread";
export const SITE_TITLE = "Velvet & Thread — AI Virtual Fitting Room";
export const SITE_DESCRIPTION =
  "Try on clothes with AI before you buy. Upload your photo, pick a garment, and see yourself wearing it — powered by the Clothsy AI try-on API. Built for HackTheFashion Global'26.";

/** 1200×630 social card; the crop parameters make the declared size true. */
export const SOCIAL_IMAGE = {
  url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&h=630&q=80",
  width: 1200,
  height: 630,
  alt: "A shopper carrying fashion shopping bags",
};

interface PageSeo {
  title: string;
  description: string;
  /** Route path, e.g. "/shop". Becomes canonical + og:url. Omit only
   *  for the 404 page, which must not canonicalise to a fake route. */
  path?: string;
  /** Optional shorter/different social description; defaults to description. */
  ogDescription?: string;
  /** Optional social image; defaults to the site card. Omit width/height
   *  when the real pixel size is not known — never declare a guessed size. */
  image?: { url: string; alt: string; width?: number; height?: number };
  /** Personal/localStorage pages pass { index: false, follow: true }:
   *  share cards still work, but empty-for-a-crawler pages stay out of
   *  the index and out of the sitemap. */
  robots?: Metadata["robots"];
}

export function pageMetadata({
  title,
  description,
  path,
  ogDescription,
  image,
  robots,
}: PageSeo): Metadata {
  const socialDescription = ogDescription ?? description;
  const socialImage = image ?? SOCIAL_IMAGE;
  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    ...(robots ? { robots } : {}),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title,
      description: socialDescription,
      ...(path ? { url: path } : {}),
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: socialDescription,
      images: [socialImage],
    },
  };
}
