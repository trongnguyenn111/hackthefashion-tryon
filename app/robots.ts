import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal pages (/my-tryons, /compare, /wishlist, /offline) stay
      // crawlable so crawlers can see their `noindex` meta; only the
      // try-on API is off limits.
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
