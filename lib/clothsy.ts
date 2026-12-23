// Server-side client for the Clothsy AI try-on API.
// Docs: https://clothsyai.fabricvton.com/docs/api/
// The API key is read ONLY from the server environment (CLOTHSY_API_KEY)
// and never leaves the server — the browser talks to our /api/tryon route.
//
// ASYNC FLOW (storefront pattern recommended by the Clothsy docs):
//   1. uploadImage()     POST /images        → img_… id (shopper photo / garment photo)
//   2. startTryOn()      POST /tryons        → answers straight away with
//                                              { id, status: "pending", pollUrl }
//   3. getTryOnStatus()  GET  /tryons/{id}   → { id, status: "pending" | "success" | "failed",
//                                                resultUrl, message }
// Our route returns the try-on id to the browser after step 2 (HTTP 202) and
// the browser polls step 3 through GET /api/tryon?id=… every few seconds.
// No server request ever waits for the image to be generated, so every call
// stays far inside Vercel Hobby's 60 s function limit. (The sync endpoint
// /tryons/sync is meant for scripts/batch jobs, not storefronts — not used.)
//
// ⚠️ LIVE TEST NOTE — the live path has NEVER been exercised against the real
// API (no key yet at time of writing). The FIRST thing to do when the key
// arrives: run ONE real try-on, watch the server logs for the raw Clothsy
// response shape, and fix the defensive parsers below if the real shape
// differs. The parsers accept several shapes on purpose — see extractId /
// extractResultUrl / normaliseStatus — but a shape we never imagined will
// still fail loudly (and safely) instead of silently returning nothing.

import { isSafeUpstreamHttpsUrl } from "./tryonApiSecurity";

const BASE_URL = "https://api.clothsyai.fabricvton.com/api/v1";
const SAFE_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

export function getApiKey(): string | null {
  const key = process.env.CLOTHSY_API_KEY;
  return key && key.trim().length > 0 ? key.trim() : null;
}

export function isLiveMode(): boolean {
  return getApiKey() !== null;
}

export class ClothsyApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * Log a Clothsy failure server-side: context + HTTP status + error code
 * only. Upstream bodies are never logged — they can carry personal result
 * URLs — and neither is the API key.
 */
function logClothsyError(context: string, status: number, code: string) {
  console.error(`[clothsy] ${context} failed: HTTP ${status} (${code})`);
}

/** Shape-only log for unexpected payloads: top-level keys, never values. */
function logUnexpectedShape(context: string, data: unknown) {
  const keys = data && typeof data === "object" ? Object.keys(data).join(",") : typeof data;
  console.error(`[clothsy] ${context}: unexpected response shape (keys: ${keys})`);
}

async function parseError(res: Response, context: string): Promise<ClothsyApiError> {
  const raw = await res.text().catch(() => "");
  let body: { error?: string; code?: string; message?: string } = {};
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    // non-JSON error body
  }
  const code = typeof body.code === "string" && /^[A-Z0-9_]{1,64}$/.test(body.code) ? body.code : "UNKNOWN";
  logClothsyError(context, res.status, code);
  // Upstream wording stays server-side; shoppers get friendlyErrorMessage.
  return new ClothsyApiError(res.status, code, `Clothsy API error (HTTP ${res.status})`);
}

/** Idempotency-Key for POST /tryons (docs: 8–128 chars). A UUID is 36 chars. */
function idempotencyKey(): string {
  // crypto.randomUUID is available in the Node runtime.
  return crypto.randomUUID();
}

// --- Defensive response parsing -------------------------------------------
// The docs show one shape; the real API may return another (nested `data`,
// snake_case fields, different status words). Accept every shape we have
// seen documented or can reasonably expect, and fail loudly otherwise.

type JsonRecord = Record<string, unknown>;

function asRecord(v: unknown): JsonRecord | null {
  return typeof v === "object" && v !== null ? (v as JsonRecord) : null;
}

function pickString(...candidates: unknown[]): string | null {
  for (const c of candidates) {
    if (typeof c === "string" && c.length > 0) return c;
  }
  return null;
}

/** Extract a try-on / image id from `{id}`, `{data:{id}}`, `{image_id}` … */
export function extractId(data: unknown): string | null {
  const d = asRecord(data);
  if (!d) return null;
  const nested = asRecord(d.data);
  return pickString(
    d.id,
    d.tryOnId,
    d.tryon_id,
    d.try_on_id,
    d.image_id,
    d.imageId,
    nested?.id,
    nested?.tryOnId,
    nested?.tryon_id,
    nested?.try_on_id,
    nested?.image_id,
    nested?.imageId,
  );
}

/**
 * Extract a result image URL from camelCase / snake_case / nested shapes.
 * Only a credential-free https URL is accepted — anything else (javascript:,
 * data:, http:, embedded credentials) is treated as no result, so an
 * unexpected upstream payload can never become a link/img src in the browser.
 */
export function extractResultUrl(data: unknown): string | null {
  const d = asRecord(data);
  if (!d) return null;
  const nested = asRecord(d.data);
  const candidate = pickString(
    d.resultUrl,
    d.result_url,
    d.outputUrl,
    d.output_url,
    d.imageUrl,
    d.image_url,
    d.url,
    nested?.resultUrl,
    nested?.result_url,
    nested?.outputUrl,
    nested?.output_url,
    nested?.imageUrl,
    nested?.image_url,
    nested?.url,
  );
  return isSafeUpstreamHttpsUrl(candidate) ? candidate : null;
}

/** Normalise status words: "completed"/"done" → "success", "error" → "failed", "processing" → "pending". */
export function normaliseStatus(raw: unknown): "success" | "failed" | "pending" | null {
  if (typeof raw !== "string") return null;
  const s = raw.toLowerCase();
  if (s === "success" || s === "completed" || s === "complete" || s === "done") return "success";
  if (s === "failed" || s === "failure" || s === "error") return "failed";
  if (s === "pending" || s === "processing" || s === "queued" || s === "running" || s === "created")
    return "pending";
  return null;
}

export interface TryOnResult {
  id: string;
  status: "success" | "failed" | "pending";
  resultUrl: string | null;
  message?: string;
}

function parseTryOnPayload(data: unknown): TryOnResult {
  const d = asRecord(data) ?? {};
  const nested = asRecord(d.data);
  const statusRaw = d.status ?? nested?.status;
  const status = normaliseStatus(statusRaw);
  const resultUrl = extractResultUrl(data);
  const id = extractId(data) ?? "";
  const message = pickString(d.message, d.error, nested?.message, nested?.error) ?? undefined;
  if (status === "pending") return { id, status: "pending", resultUrl: null, message };
  if (status === "success") return { id, status: "success", resultUrl, message };
  if (status === "failed") return { id, status: "failed", resultUrl: null, message };
  // Unknown / missing status: if there is a result URL, treat it as success
  // (some APIs return the image with no status field); otherwise fail loudly.
  if (resultUrl) return { id, status: "success", resultUrl, message };
  logUnexpectedShape("parseTryOnPayload", data);
  return { id, status: "failed", resultUrl: null, message: "Unexpected Clothsy response shape." };
}

function isTimeoutOrAbort(err: unknown): boolean {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
}

function requireKey(): string {
  const key = getApiKey();
  if (!key) throw new ClothsyApiError(0, "NO_API_KEY", "CLOTHSY_API_KEY is not configured.");
  return key;
}

/**
 * Upload a shopper / garment photo. POST /images (multipart, field `file`).
 * Returns the img_… id. The caller caps the fetch (route: 20 s per upload)
 * so the whole POST /api/tryon stays well under the 60 s function limit.
 */
export async function uploadImage(
  bytes: Uint8Array,
  contentType: string,
  filename: string,
  timeoutMs = 20_000,
): Promise<string> {
  const key = requireKey();

  const form = new FormData();
  form.append("file", new Blob([bytes as BlobPart], { type: contentType }), filename);

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(Math.max(3_000, timeoutMs)),
    });
  } catch (err) {
    if (isTimeoutOrAbort(err)) {
      console.error(`[clothsy] uploadImage timed out after ${timeoutMs} ms`);
      throw new ClothsyApiError(504, "UPLOAD_TIMEOUT", "Uploading the photo to Clothsy timed out. Please try again.");
    }
    console.error("[clothsy] uploadImage network error:", err instanceof Error ? err.name : typeof err);
    throw err;
  }
  if (!res.ok) throw await parseError(res, "uploadImage");
  const data: unknown = await res.json().catch(() => null);
  const id = extractId(data);
  if (!id || !SAFE_ID_RE.test(id)) {
    logUnexpectedShape("uploadImage", data);
    throw new ClothsyApiError(0, "UNEXPECTED_RESPONSE", "Clothsy returned an unexpected response for the image upload.");
  }
  return id;
}

export interface TryOnInput {
  personImageId?: string;
  personImageUrl?: string;
  garmentImageId?: string;
  garmentImageUrl?: string;
  title?: string;
}

/**
 * Create a try-on ASYNCHRONOUSLY: POST /tryons. Clothsy answers straight away
 * with { id, status: "pending", pollUrl } — this function never waits for the
 * image itself. Returns the try-on id; the browser then polls
 * GET /api/tryon?id=… (→ getTryOnStatus) until success / failed.
 * The short timeout (default 15 s) only covers Clothsy accepting the job.
 */
export async function startTryOn(input: TryOnInput, timeoutMs = 15_000): Promise<string> {
  const key = requireKey();

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/tryons`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Idempotency-Key": idempotencyKey(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...input, consent: true }),
      signal: AbortSignal.timeout(Math.max(3_000, timeoutMs)),
    });
  } catch (err) {
    if (isTimeoutOrAbort(err)) {
      console.error(`[clothsy] startTryOn timed out after ${timeoutMs} ms`);
      throw new ClothsyApiError(
        504,
        "START_TIMEOUT",
        "The try-on service took too long to accept the request. Please wait a minute before trying again.",
      );
    }
    console.error("[clothsy] startTryOn network error:", err instanceof Error ? err.name : typeof err);
    throw err;
  }
  if (!res.ok) throw await parseError(res, "startTryOn");
  const data: unknown = await res.json().catch(() => null);
  const id = extractId(data);
  if (!id || !SAFE_ID_RE.test(id)) {
    logUnexpectedShape("startTryOn", data);
    throw new ClothsyApiError(0, "UNEXPECTED_RESPONSE", "Clothsy accepted the try-on but returned no id to track it.");
  }
  return id;
}

/**
 * ONE status check for a try-on id: GET /tryons/{id}. Returns the FULL status —
 * "pending" is reported as "pending" (never mapped to failed), so the browser
 * keeps polling. Used by GET /api/tryon?id=….
 */
export async function getTryOnStatus(id: string, timeoutMs = 10_000): Promise<TryOnResult> {
  const key = requireKey();
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/tryons/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(Math.max(3_000, timeoutMs)),
      cache: "no-store",
    });
  } catch (err) {
    if (isTimeoutOrAbort(err)) {
      console.error(`[clothsy] getTryOnStatus(${id}) timed out after ${timeoutMs} ms`);
      throw new ClothsyApiError(504, "STATUS_TIMEOUT", "Checking the try-on status timed out — please check again in a few seconds.");
    }
    console.error(`[clothsy] getTryOnStatus(${id}) network error:`, err instanceof Error ? err.name : typeof err);
    throw err;
  }
  if (!res.ok) throw await parseError(res, `getTryOnStatus(${id})`);
  const data: unknown = await res.json().catch(() => null);
  const parsed = parseTryOnPayload(data);
  if (parsed.status === "failed") {
    console.error(`[clothsy] try-on ${id} failed (code: ${parsed.message && /^[A-Z0-9_]{1,64}$/.test(parsed.message) ? parsed.message : "unknown"})`);
  } else if (parsed.status === "success" && !parsed.resultUrl) {
    logUnexpectedShape(`getTryOnStatus(${id}) success without a safe result URL`, data);
  }
  return { ...parsed, id: parsed.id || id };
}

/**
 * Friendly, shopper-facing message for a known Clothsy error code, or null
 * for an unknown code. Raw upstream wording is never shown to shoppers.
 */
export function friendlyFailureReason(code: string): string | null {
  switch (code) {
    case "NO_API_KEY":
      return "Demo mode is on because no Clothsy API key is configured yet. Add CLOTHSY_API_KEY to go live.";
    case "INSUFFICIENT_CREDITS":
      return "This demo ran out of Clothsy try-on credits. Please try again later.";
    case "PERSON_PHOTO_REJECTED":
      return "That photo doesn't clearly show one adult facing the camera. Try a full-length, front-facing photo.";
    case "GARMENT_REJECTED":
      return "This garment photo can't be used for virtual try-on. Try a clearer product photo.";
    case "IMAGE_TOO_LARGE":
      return "The photo is larger than 4 MB. Please use a smaller image.";
    case "UNSUPPORTED_IMAGE":
      return "Please upload a JPEG or PNG photo.";
    case "RATE_LIMITED":
      return "Too many try-ons at once — please wait a few seconds and try again.";
    case "INVALID_API_KEY":
      return "The configured Clothsy API key is invalid. The shop owner needs to update it.";
    case "CONSENT_REQUIRED":
      return "Please confirm the consent checkbox before trying on.";
    case "UNEXPECTED_RESPONSE":
      return "Clothsy answered in a format we didn't expect. The shop owner has been notified via the server logs.";
    default:
      return null;
  }
}

/** Friendly message for any error; unknown codes get a generic line. */
export function friendlyErrorMessage(code: string): string {
  return (
    friendlyFailureReason(code) ??
    "The try-on service returned an unexpected error. Please try again in a few minutes."
  );
}
