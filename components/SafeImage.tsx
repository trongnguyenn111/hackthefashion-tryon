"use client";

import Image from "next/image";
import { useState } from "react";
import { OPTIMIZABLE_IMAGE_HOST_SET } from "@/lib/imageHosts";

/**
 * SafeImage — a thin client wrapper around next/image used across the app.
 *
 * - Remote images on hosts allowed by `images.remotePatterns` in next.config.ts
 *   are served through the Next.js Image Optimization API (WebP + responsive sizes).
 * - `data:` / `blob:` URLs (user uploads, canvas composites in TryOnStudio) and
 *   unconfigured external hosts skip the optimizer so they render directly.
 * - Uses a tiny inline shimmer SVG `blurDataURL` while loading.
 * - On error, first retries the SAME src unoptimized (an optimizer/upstream
 *   fetch failure must not turn a real catalogue photo into a stock
 *   fallback), then swaps once to a known-good fallback image; if that also
 *   fails, renders a plain `bg-cream` div with `alt` text.
 */

export const FALLBACK_IMAGE_SRC =
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80";

/** Shared with `images.remotePatterns` in next.config.ts (lib/imageHosts.ts). */
const OPTIMIZABLE_HOSTS = OPTIMIZABLE_IMAGE_HOST_SET;

/** 10×10 cream shimmer SVG — kept tiny since Next.js enlarges and blurs it. */
const SHIMMER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10">' +
  '<defs><linearGradient id="s" x1="0" x2="1" y1="0" y2="0">' +
  '<stop offset="0" stop-color="#efe8dd"/><stop offset="0.5" stop-color="#faf7f2"/><stop offset="1" stop-color="#efe8dd"/>' +
  "</linearGradient></defs>" +
  '<rect width="10" height="10" fill="#efe8dd"/>' +
  '<rect width="10" height="10" fill="url(#s)">' +
  '<animate attributeName="x" from="-10" to="10" dur="1.2s" repeatCount="indefinite"/>' +
  "</rect></svg>";

const SHIMMER_BLUR_DATA_URL = `data:image/svg+xml;base64,${btoa(SHIMMER_SVG)}`;

function shouldSkipOptimization(src: string): boolean {
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;
  if (src.startsWith("/") && !src.startsWith("//")) return false;
  try {
    const url = new URL(src);
    return !(url.protocol === "https:" && OPTIMIZABLE_HOSTS.has(url.hostname));
  } catch {
    return true;
  }
}

interface BaseProps {
  src: string;
  alt: string;
  sizes?: string;
  /** LCP image: mapped to next/image `preload` (`priority` is deprecated in Next.js 16). */
  priority?: boolean;
  className?: string;
  quality?: number;
}

export type SafeImageProps = BaseProps &
  ({ fill: true; width?: never; height?: never } | { fill?: false; width: number; height: number });

type Stage = "original" | "direct" | "fallback" | "failed";

export default function SafeImage(props: SafeImageProps) {
  return <SafeImageInner key={props.src} {...props} />;
}

function SafeImageInner({ src, alt, sizes, priority = false, className, quality, ...dims }: SafeImageProps) {
  const [stage, setStage] = useState<Stage>("original");

  const isFill = dims.fill === true;

  if (stage === "failed") {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${isFill ? "absolute inset-0 " : ""}flex items-center justify-center bg-cream p-2 text-center text-xs text-ink/65 ${className ?? ""}`}
        style={!isFill && dims.width && dims.height ? { aspectRatio: `${dims.width} / ${dims.height}` } : undefined}
      >
        {alt}
      </div>
    );
  }

  const currentSrc = stage === "fallback" ? FALLBACK_IMAGE_SRC : src;
  const skipOptimization = stage === "direct" || shouldSkipOptimization(currentSrc);
  const sizeProps = isFill ? { fill: true as const } : { width: dims.width, height: dims.height };

  return (
    <Image
      src={currentSrc}
      alt={alt}
      {...sizeProps}
      sizes={sizes}
      preload={priority}
      loading={priority ? "eager" : "lazy"}
      quality={quality}
      className={className}
      placeholder="blur"
      blurDataURL={SHIMMER_BLUR_DATA_URL}
      unoptimized={skipOptimization}
      onError={() => {
        setStage((s) => {
          // Optimizer failed but the origin may still serve the photo
          // directly to the browser — retry the real src before any
          // stock fallback. Already-unoptimized srcs skip that retry.
          if (s === "original" && !shouldSkipOptimization(src)) return "direct";
          if ((s === "original" || s === "direct") && src !== FALLBACK_IMAGE_SRC) return "fallback";
          return "failed";
        });
      }}
    />
  );
}
