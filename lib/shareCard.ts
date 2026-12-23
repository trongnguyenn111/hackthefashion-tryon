"use client";

import { formatPrice } from "./formatPrice";
import { resolveProductSource, visualizationDisclaimer } from "./productSource";
import { isSafeThumbnailDataUrl, type TryOnMode } from "./tryOnHistory";

/**
 * Result share card (TryOn r3, Muse Spark — Gemini Neon + Claude
 * Antigravity were both out of quota for this round).
 *
 * The card is drawn on a canvas entirely on this device from the SAVED
 * derived result thumbnail (`thumbnailDataUrl`, <=280px) plus catalogue
 * truth resolved by stable `productId`: garment name, real catalogue
 * price/brand, and the verified original-listing `shopUrl` where the
 * catalogue carries one (otherwise the internal product page, labelled as
 * such — never passed off as the original listing; custom/unknown garments
 * get "Source unavailable" and no invented price).
 *
 * Privacy contract: this module only ever receives the derived result
 * thumbnail. The shopper's original photo is never an input, never drawn,
 * and never shared. The live Clothsy result URL is not fetched either, so
 * the card still works after the 24-hour link expires.
 *
 * Delivery: Web Share API with files when `navigator.canShare({ files })`
 * says the PNG file can be shared; otherwise the card downloads as a PNG.
 */

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

export type ShareCardStatus =
  | "shared"
  | "downloaded"
  | "cancelled"
  | "unavailable"
  | "failed";

export interface ShareCardInput {
  mode: TryOnMode;
  /** Stable catalogue product id, or null for a custom uploaded garment. */
  productId: string | null;
  /** Garment name recorded with the try-on (fallback only, never invented). */
  recordedName: string;
  /**
   * Saved derived result thumbnail ONLY (`TryOnHistoryItem.thumbnailDataUrl`).
   * Never pass the shopper's original photo here.
   */
  thumbnailDataUrl: string | null;
}

export interface ShareCardModel {
  name: string;
  /** "AI-GENERATED" (live) or "SIMULATED — NOT AI" (mock). */
  badge: string;
  /** Real catalogue price line, or an honest unavailable line. */
  priceLine: string;
  /** "Original listing" | "Velvet & Thread product page" | "Source unavailable". */
  linkLabel: string;
  /** Verified shop link or internal product-page URL; null when unavailable. */
  linkUrl: string | null;
  disclaimer: string;
  shareTitle: string;
  shareText: string;
  fileName: string;
}

export interface ShareCardOutcome {
  status: ShareCardStatus;
  message: string;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * Pure model builder (no canvas/DOM) so catalogue truth + honest labels can
 * be asserted in Node. `origin` is injectable for tests; in the browser it
 * defaults to the current origin.
 */
export function buildShareCardModel(
  input: Omit<ShareCardInput, "thumbnailDataUrl">,
  origin?: string,
): ShareCardModel {
  const source = resolveProductSource(input.productId, input.recordedName);
  const product = source.product;
  const badge = input.mode === "live" ? "AI-GENERATED" : "SIMULATED — NOT AI";
  const disclaimer = visualizationDisclaimer(input.mode);

  const priceLine = product
    ? `${formatPrice(product.price)} · ${product.brand}`
    : input.productId
      ? "Price unavailable — not in the current catalogue"
      : "Price unavailable — custom garment";

  const baseOrigin =
    origin ??
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://hackthefashion-tryon-by-nguyentrongnguyen.vercel.app");

  let linkLabel: string;
  let linkUrl: string | null;
  if (source.originalListingUrl) {
    linkLabel = "Original listing";
    linkUrl = source.originalListingUrl;
  } else if (source.productHref) {
    linkLabel = "Velvet & Thread product page";
    linkUrl = `${baseOrigin}${source.productHref}`;
  } else {
    linkLabel = "Source unavailable";
    linkUrl = null;
  }

  const shareTitle =
    input.mode === "live"
      ? `${source.name} — AI Try-On · Velvet & Thread`
      : `${source.name} — Simulated Try-On Preview (Not AI) · Velvet & Thread`;

  const shareTextParts = [
    input.mode === "live"
      ? `AI-generated try-on of ${source.name} on Velvet & Thread`
      : `Simulated try-on preview (demo mode — NOT AI) for ${source.name} on Velvet & Thread`,
  ];
  if (product) shareTextParts.push(`${formatPrice(product.price)} · ${product.brand}`);
  shareTextParts.push(disclaimer);
  if (linkUrl) shareTextParts.push(`${linkLabel}: ${linkUrl}`);

  return {
    name: source.name,
    badge,
    priceLine,
    linkLabel,
    linkUrl,
    disclaimer,
    shareTitle,
    shareText: shareTextParts.join("\n"),
    fileName: `${input.mode === "live" ? "ai" : "simulated"}-tryon-${slugify(source.name) || "look"}-share-card.png`,
  };
}

/** Word-wrap with ellipsis truncation at `maxLines`. */
function wrapWords(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines) {
    // Ellipsize the last line if text was dropped or it still overflows.
    let last = lines[maxLines - 1];
    const joined = lines.join(" ");
    if (joined.length < text.replace(/\s+/g, " ").length) {
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

/** Character-wrap for URLs (no spaces to break on). */
function wrapChars(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  let rest = text;
  while (rest.length > 0 && lines.length < maxLines) {
    if (ctx.measureText(rest).width <= maxWidth) {
      lines.push(rest);
      rest = "";
      break;
    }
    let cut = rest.length;
    while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut -= 1;
    lines.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest.length > 0 && lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function loadThumbnail(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Saved thumbnail could not be decoded"));
    img.src = dataUrl;
  });
}

const INK = "#1c1917";
const CREAM = "#faf7f2";
const ACCENT = "#c2410c";

/** Draw the share card and return it as a PNG blob. Throws on canvas failure. */
export async function createShareCardBlob(input: ShareCardInput): Promise<Blob> {
  if (!isSafeThumbnailDataUrl(input.thumbnailDataUrl)) {
    throw new Error("No saved result thumbnail for this try-on");
  }
  const model = buildShareCardModel(input);
  const img = await loadThumbnail(input.thumbnailDataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser");

  const W = SHARE_CARD_WIDTH;
  const pad = 72;
  const contentW = W - pad * 2;

  // Background + frame
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, SHARE_CARD_HEIGHT);
  ctx.strokeStyle = "rgba(28,25,23,0.14)";
  ctx.lineWidth = 2;
  roundedRectPath(ctx, 24, 24, W - 48, SHARE_CARD_HEIGHT - 48, 36);
  ctx.stroke();

  // Header: brand left, honest mode badge right
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.font = "700 34px Georgia, 'Times New Roman', serif";
  ctx.fillText("VELVET & THREAD", pad, 104);

  ctx.font = "700 26px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const badgeTextW = ctx.measureText(model.badge).width;
  const badgeW = badgeTextW + 44;
  const badgeH = 48;
  const badgeX = W - pad - badgeW;
  const badgeY = 66;
  ctx.fillStyle = input.mode === "live" ? "#047857" : "#fbbf24";
  roundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fill();
  ctx.fillStyle = input.mode === "live" ? "#ffffff" : "#451a03";
  ctx.fillText(model.badge, badgeX + 22, badgeY + 34);

  // Result thumbnail (contain — never cropped, never the original photo)
  const imgX = pad;
  const imgY = 148;
  const imgW = contentW;
  const imgH = 640;
  ctx.save();
  roundedRectPath(ctx, imgX, imgY, imgW, imgH, 28);
  ctx.clip();
  ctx.fillStyle = "#efe7db";
  ctx.fillRect(imgX, imgY, imgW, imgH);
  const scale = Math.min(imgW / img.naturalWidth, imgH / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  ctx.drawImage(img, imgX + (imgW - drawW) / 2, imgY + (imgH - drawH) / 2, drawW, drawH);
  ctx.restore();
  ctx.strokeStyle = "rgba(28,25,23,0.12)";
  roundedRectPath(ctx, imgX, imgY, imgW, imgH, 28);
  ctx.stroke();

  // Garment name (catalogue name when resolved)
  let y = imgY + imgH + 72;
  ctx.fillStyle = INK;
  ctx.font = "700 52px Georgia, 'Times New Roman', serif";
  for (const line of wrapWords(ctx, model.name, contentW, 2)) {
    ctx.fillText(line, pad, y);
    y += 62;
  }

  // Real catalogue price + brand (or honest unavailable line)
  y += 6;
  ctx.font = "600 38px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = ACCENT;
  ctx.fillText(model.priceLine, pad, y);
  y += 54;

  // Shop link: verified original listing, else labelled product page, else unavailable
  ctx.font = "700 24px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "rgba(28,25,23,0.55)";
  ctx.fillText(model.linkLabel.toUpperCase(), pad, y);
  y += 40;
  if (model.linkUrl) {
    ctx.font = "400 29px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = INK;
    for (const line of wrapChars(ctx, model.linkUrl, contentW, 2)) {
      ctx.fillText(line, pad, y);
      y += 38;
    }
  }

  // Footer: honest disclaimer pinned near the bottom
  ctx.font = "500 29px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "rgba(28,25,23,0.72)";
  const disclaimerLines = wrapWords(ctx, model.disclaimer, contentW, 2);
  let footerY = SHARE_CARD_HEIGHT - 118 - (disclaimerLines.length - 1) * 38;
  for (const line of disclaimerLines) {
    ctx.fillText(line, pad, footerY);
    footerY += 38;
  }
  ctx.font = "400 24px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "rgba(28,25,23,0.5)";
  ctx.fillText("Card image: saved result thumbnail · original photo not included", pad, SHARE_CARD_HEIGHT - 64);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG export failed in this browser"));
    }, "image/png");
  });
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Build the card and deliver it: Web Share with the PNG file when supported,
 * PNG download otherwise (including when the share sheet errors for any
 * reason other than the shopper cancelling).
 */
export async function shareTryOnCard(input: ShareCardInput): Promise<ShareCardOutcome> {
  if (!isSafeThumbnailDataUrl(input.thumbnailDataUrl)) {
    return {
      status: "unavailable",
      message:
        "No saved result thumbnail for this try-on, so a share card can't be made. Try this piece on again to save one.",
    };
  }

  const model = buildShareCardModel(input);
  let blob: Blob;
  try {
    blob = await createShareCardBlob(input);
  } catch {
    return {
      status: "failed",
      message: "Couldn't build the share card in this browser. The result image download still works.",
    };
  }

  const file = new File([blob], model.fileName, { type: "image/png" });
  const canShareFiles =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  if (canShareFiles) {
    try {
      await navigator.share({ title: model.shareTitle, text: model.shareText, files: [file] });
      return { status: "shared", message: "Shared share card ✓" };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return { status: "cancelled", message: "" };
      }
      // Any other share failure falls back to a PNG download below.
    }
  }

  try {
    downloadBlob(blob, model.fileName);
    return {
      status: "downloaded",
      message: canShareFiles
        ? "Share sheet unavailable — card downloaded as PNG ✓"
        : "Card downloaded as PNG ✓",
    };
  } catch {
    return {
      status: "failed",
      message: "Couldn't download the share card in this browser.",
    };
  }
}
