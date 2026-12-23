/**
 * Hosts whose images may go through the Next.js Image Optimization API
 * (responsive `srcset` + WebP/AVIF instead of the full-size original).
 *
 * Single source of truth: `next.config.ts` builds `images.remotePatterns`
 * from this list and `components/SafeImage.tsx` uses it to decide whether
 * to skip optimization — the two can no longer drift apart.
 *
 * The catalogue hosts are exactly the hosts appearing in `image:` fields
 * in `lib/products.ts` (products, looks, occasions), audited TryOn r8.
 * Only exact https hostnames are listed — no wildcards — so the optimizer
 * cannot be pointed at arbitrary origins. `data:`/`blob:` uploads and any
 * other host still render unoptimized in SafeImage.
 */
export const OPTIMIZABLE_IMAGE_HOSTS = [
  // Stock / sample photos + live Clothsy results
  "images.unsplash.com",
  "images.pexels.com",
  "api.clothsyai.fabricvton.com",
  // Real catalogue photo hosts (lib/products.ts `image:` fields)
  "www.12thtribe.com",
  "cdn.apexwalkdreampairs.com",
  "cdn.shopify.com",
  "cdnimg.dreampairs.com",
  "down-vn.img.susercontent.com",
  "dtcralphlauren.scene7.com",
  "img.joomcdn.net",
  "img.ltwebstatic.com",
  "m.media-amazon.com",
  "mediahub.karenmillen.com",
  "mediahub.prettylittlething.com",
  "mintvelvet.com",
  "mooyius.com",
  "n.nordstrommedia.com",
  "soniabegonia.com",
  "static.zara.net",
  "thumb.wikimedia.org",
  "www.gap.com",
  "www.pavoi.com",
] as const;

export const OPTIMIZABLE_IMAGE_HOST_SET: ReadonlySet<string> = new Set(
  OPTIMIZABLE_IMAGE_HOSTS,
);
