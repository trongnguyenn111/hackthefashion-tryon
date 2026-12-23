"use client";

import { isSafeHttpsUrl, isSafeProductId } from "@/lib/tryOnHistory";
import { SITE_URL } from "@/lib/seo";

export type ShareOutcomeStatus = "shared" | "copied" | "cancelled" | "expired" | "unsupported";

export interface ShareTryOnInput {
  mode: "live" | "mock";
  productName: string;
  productId?: string | null;
  /** Live Clothsy https:// result URL ONLY. Never pass or share the shopper's original photo. */
  liveResultUrl?: string | null;
  /** True when a live 24-hour Clothsy link has expired. */
  expired?: boolean;
}

export interface ShareTryOnResult {
  status: ShareOutcomeStatus;
  message: string;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to hidden textarea + execCommand("copy").
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Privacy-safe result sharing:
 * - NEVER shares the shopper's original photo (no raw photo files or data URLs).
 * - Live mode shares only the Clothsy AI result link + product name (when not expired).
 * - Mock mode explicitly states it is a SIMULATED preview (not AI) and shares
 *   the garment/studio link + product name (never the shopper's photo).
 * - Uses Web Share API when available, falling back to copying the share text + link.
 */
export async function shareTryOnResult(input: ShareTryOnInput): Promise<ShareTryOnResult> {
  const name =
    input.productName
      .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "Velvet & Thread garment";

  if (input.mode === "live") {
    if (input.expired || !isSafeHttpsUrl(input.liveResultUrl)) {
      return {
        status: "expired",
        message: "Live result link expired (24h). Try this piece on again to share a fresh link.",
      };
    }
  }

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : SITE_URL;

  const isMock = input.mode === "mock";
  const shareUrl = isMock
    ? isSafeProductId(input.productId)
      ? `${origin}/product/${encodeURIComponent(input.productId)}`
      : `${origin}/#studio`
    : input.liveResultUrl!;

  const title = isMock
    ? `${name} — Simulated Try-On Preview (Not AI) · Velvet & Thread`
    : `${name} — AI Try-On · Velvet & Thread`;

  const text = isMock
    ? `Simulated try-on preview (demo mode — NOT AI) for ${name} on Velvet & Thread`
    : `AI-generated try-on of ${name} on Velvet & Thread (result link valid up to 24h)`;

  // 1. Web Share API (link + text only — never raw photo files)
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return {
        status: "shared",
        message: isMock ? "Shared simulated preview link ✓" : "Shared result link ✓",
      };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return { status: "cancelled", message: "" };
      }
      // Fall through to clipboard fallback on any non-abort error.
    }
  }

  // 2. Fallback: copy text (with product name + AI/Simulated label) and link
  const clipboardPayload = `${text}: ${shareUrl}`;
  const copied = await copyTextToClipboard(clipboardPayload);
  if (copied) {
    return {
      status: "copied",
      message: isMock ? "Copied simulated link ✓" : "Result link copied ✓",
    };
  }

  return {
    status: "unsupported",
    message: "Sharing is unavailable in this browser.",
  };
}
