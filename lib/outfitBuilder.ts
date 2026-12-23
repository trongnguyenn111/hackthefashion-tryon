"use client";

import { getProduct, PRODUCTS, type Product } from "./products";
import { resolveProductSource, type ProductSource } from "./productSource";
import {
  isSafeThumbnailDataUrl,
  MAX_THUMBNAIL_CHARS,
  type NewTryOnHistoryEntry,
  type TryOnOutfitRef,
} from "./tryOnHistory";

/**
 * Honest outfit builder (TryOn r4, Muse Spark — Gemini Neon + Claude
 * Antigravity were both out of quota for this round).
 *
 * The catalogue carries a real `category` per piece, including "Tops" and
 * "Bottoms", so the builder only ever pairs one real Top with one real
 * Bottom from `lib/products.ts` (untouched — no synthetic pieces, prices or
 * images). Saving creates a SIMULATED outfit board in My Try-Ons: a canvas
 * composite of the two catalogue thumbnails plus a per-piece shop row.
 *
 * It is NOT an AI try-on: no photo is uploaded, nobody is shown wearing the
 * outfit, `/api/tryon` is never called and no Clothsy credit is spent. The
 * saved entry is `mode: "mock"` with `productId: null` (so no single-piece
 * resolver can pass the board off as one garment) and an `outfit` ref holding
 * both stable catalogue ids. Each piece links to its verified original
 * listing only where the catalogue carries a `shopUrl`; otherwise it shows
 * "Source unavailable" next to the labelled internal product page — a listing
 * URL is never guessed.
 */

export const OUTFIT_BADGE = "SIMULATED OUTFIT — NOT AI";

export const OUTFIT_DISCLAIMER =
  "Simulated outfit board — not AI, nobody is wearing this outfit, and not a fit or size recommendation.";

export type OutfitRole = "Top" | "Bottom";

export interface OutfitPiece {
  role: OutfitRole;
  /** Catalogue product when the id still resolves, otherwise null. */
  product: Product | null;
  /** Compare-to-shop resolution (verified listing or "Source unavailable"). */
  source: ProductSource;
}

/** Real catalogue tops, in catalogue order. */
export function outfitTops(): Product[] {
  return PRODUCTS.filter((p) => p.category === "Tops");
}

/** Real catalogue bottoms, in catalogue order. */
export function outfitBottoms(): Product[] {
  return PRODUCTS.filter((p) => p.category === "Bottoms");
}

/**
 * A pair is only an outfit when both ids resolve to real catalogue pieces,
 * the first is categorised "Tops", the second "Bottoms", and they differ.
 */
export function resolveOutfitPair(
  topProductId: string | null | undefined,
  bottomProductId: string | null | undefined,
): { top: Product; bottom: Product } | null {
  if (!topProductId || !bottomProductId || topProductId === bottomProductId) return null;
  const top = getProduct(topProductId);
  const bottom = getProduct(bottomProductId);
  if (!top || !bottom) return null;
  if (top.category !== "Tops" || bottom.category !== "Bottoms") return null;
  return { top, bottom };
}

export function outfitDisplayName(top: Product, bottom: Product): string {
  return `Outfit: ${top.name} + ${bottom.name}`;
}

/** Sum of the two real catalogue prices (never an invented bundle price). */
export function outfitTotal(top: Product, bottom: Product): number {
  return Math.round((top.price + bottom.price) * 100) / 100;
}

/**
 * Resolve both pieces of a saved outfit ref for display. A piece whose id no
 * longer resolves keeps an honest "Unavailable piece" row with no price and
 * no link, instead of silently dropping to a single-garment look.
 */
export function resolveOutfitPieces(
  outfit: TryOnOutfitRef | null | undefined,
): OutfitPiece[] | null {
  if (!outfit) return null;
  const piece = (role: OutfitRole, id: string): OutfitPiece => {
    const source = resolveProductSource(id, "Unavailable piece");
    return { role, product: source.product, source };
  };
  return [piece("Top", outfit.topProductId), piece("Bottom", outfit.bottomProductId)];
}

/** Total only when both pieces still resolve; otherwise null (no partial sum). */
export function outfitPiecesTotal(pieces: OutfitPiece[] | null): number | null {
  if (!pieces || pieces.length !== 2) return null;
  const [a, b] = pieces;
  if (!a.product || !b.product) return null;
  return outfitTotal(a.product, b.product);
}

/**
 * Build the My Try-Ons history entry for a simulated outfit board, or null
 * when the pair is not a real Top + Bottom. `thumbnailDataUrl` must already
 * be a safe compact data URL (see createOutfitThumbnail) or null.
 */
export function buildOutfitHistoryEntry(
  topProductId: string,
  bottomProductId: string,
  thumbnailDataUrl: string | null,
  now = Date.now(),
): NewTryOnHistoryEntry | null {
  const pair = resolveOutfitPair(topProductId, bottomProductId);
  if (!pair) return null;
  const { top, bottom } = pair;
  return {
    mode: "mock",
    createdAt: now,
    expiresAt: null,
    tryOnId: null,
    // Deliberately null: the board is two pieces, not the top alone.
    productId: null,
    productName: outfitDisplayName(top, bottom),
    productBrand: null,
    productPrice: outfitTotal(top, bottom),
    productCategory: "Outfit (Top + Bottom)",
    garmentImageUrl: null,
    resultUrl: null,
    thumbnailDataUrl: isSafeThumbnailDataUrl(thumbnailDataUrl) ? thumbnailDataUrl : null,
    outfit: { topProductId: top.id, bottomProductId: bottom.id },
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    const timer = window.setTimeout(() => {
      el.src = "";
      reject(new Error("Outfit thumbnail load timeout"));
    }, 6000);
    el.onload = () => {
      window.clearTimeout(timer);
      resolve(el);
    };
    el.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("Outfit thumbnail load error"));
    };
    el.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const nw = img.naturalWidth || w;
  const nh = img.naturalHeight || h;
  const scale = Math.max(w / nw, h / nh);
  const dw = nw * scale;
  const dh = nh * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/**
 * Composite the two catalogue thumbnails into one compact board thumbnail
 * (280×373, top piece above bottom piece, SIMULATED band across the seam),
 * entirely in the browser. Returns null on CORS/network failure — the caller
 * still saves the board and My Try-Ons falls back to the two catalogue
 * images side by side. No person photo is ever an input.
 */
export async function createOutfitThumbnail(
  top: Product,
  bottom: Product,
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const [topImg, bottomImg] = await Promise.all([
      loadImage(top.image),
      loadImage(bottom.image),
    ]);
    const render = (w: number, quality: number): string => {
      const h = Math.round((w * 373) / 280);
      const half = Math.floor(h / 2);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";
      ctx.fillStyle = "#efe8dd";
      ctx.fillRect(0, 0, w, h);
      drawCover(ctx, topImg, 0, 0, w, half);
      drawCover(ctx, bottomImg, 0, half, w, h - half);
      // Honest band across the seam, baked into the saved thumbnail itself.
      const bandH = Math.max(18, Math.round(h * 0.062));
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(0, half - bandH / 2, w, bandH);
      ctx.fillStyle = "#451a03";
      ctx.font = `bold ${Math.max(9, Math.round(bandH * 0.52))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(OUTFIT_BADGE, w / 2, half + 0.5);
      return canvas.toDataURL("image/jpeg", quality);
    };
    let dataUrl = render(280, 0.62);
    if (dataUrl.length > MAX_THUMBNAIL_CHARS) dataUrl = render(210, 0.48);
    return isSafeThumbnailDataUrl(dataUrl) ? dataUrl : null;
  } catch {
    return null;
  }
}
