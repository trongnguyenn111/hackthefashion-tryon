import { PRODUCTS, SAMPLE_PEOPLE } from "./products";

/**
 * Server-side input hardening for POST /api/tryon (TryOn r15).
 *
 * The studio only ever sends two kinds of image URL: a bundled sample
 * person photo, or a catalogue garment photo. Anything else is rejected
 * here instead of being handed to Clothsy to fetch (SSRF / credit abuse
 * via an arbitrary https URL, incl. private-IP literals) or echoed back
 * to the browser in mock mode. Uploaded files are identified by magic
 * bytes, never by the client-declared MIME type, and EXIF/text metadata
 * is stripped before the bytes leave this server (mock echo or Clothsy
 * upload), so GPS/device metadata in a phone photo is not forwarded.
 */

const ALLOWED_PERSON_IMAGE_URLS: ReadonlySet<string> = new Set(
  SAMPLE_PEOPLE.map((s) => s.url),
);
const ALLOWED_GARMENT_IMAGE_URLS: ReadonlySet<string> = new Set(
  PRODUCTS.map((p) => p.image),
);

export function isAllowedPersonImageUrl(value: string): boolean {
  return ALLOWED_PERSON_IMAGE_URLS.has(value);
}

export function isAllowedGarmentImageUrl(value: string): boolean {
  return ALLOWED_GARMENT_IMAGE_URLS.has(value);
}

/** https URL with a host, no embedded credentials, no control/space chars. */
export function isSafeUpstreamHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false;
  if (/[\u0000-\u001f\u007f\s]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export type SniffedImageType = "image/jpeg" | "image/png";

/** Identify JPEG/PNG by magic bytes; the declared multipart type is untrusted. */
export function sniffImageType(bytes: Uint8Array): SniffedImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= png.length && png.every((b, i) => bytes[i] === b)) {
    return "image/png";
  }
  return null;
}

/**
 * Remove JPEG APP1 (EXIF/XMP) + COM segments, keeping everything else
 * byte-identical. Parsing stops at SOS (scan data may contain 0xFF
 * sequences that are not markers); the rest is copied verbatim. On any
 * structural surprise the original bytes are returned unchanged rather
 * than corrupting a photo Clothsy might still accept.
 */
function stripJpegMetadata(bytes: Uint8Array): Uint8Array {
  const chunks: Uint8Array[] = [bytes.subarray(0, 2)]; // SOI
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return bytes;
    const marker = bytes[offset + 1];
    if (marker === 0xda) {
      // SOS: scan data follows; copy the remainder untouched.
      chunks.push(bytes.subarray(offset));
      return concat(chunks);
    }
    if (marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      chunks.push(bytes.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (length < 2 || offset + 2 + length > bytes.length) return bytes;
    const isApp1 = marker === 0xe1;
    const isComment = marker === 0xfe;
    if (!isApp1 && !isComment) chunks.push(bytes.subarray(offset, offset + 2 + length));
    offset += 2 + length;
  }
  return bytes;
}

/** Remove PNG eXIf / tEXt / iTXt / zTXt chunks; keep all other chunks verbatim. */
function stripPngMetadata(bytes: Uint8Array): Uint8Array {
  const drop = new Set(["eXIf", "tEXt", "iTXt", "zTXt"]);
  const chunks: Uint8Array[] = [bytes.subarray(0, 8)];
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length =
      (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (length < 0 || offset + 12 + length > bytes.length) return bytes;
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7],
    );
    if (!drop.has(type)) chunks.push(bytes.subarray(offset, offset + 12 + length));
    offset += 12 + length;
    if (type === "IEND") break;
  }
  if (offset !== bytes.length) return bytes;
  return concat(chunks);
}

function concat(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/** Strip EXIF/text metadata from a sniffed JPEG/PNG. Other types pass through. */
export function stripImageMetadata(bytes: Uint8Array, type: SniffedImageType): Uint8Array {
  return type === "image/jpeg" ? stripJpegMetadata(bytes) : stripPngMetadata(bytes);
}

const IP_CHARS_RE = /^[0-9a-fA-F:.]+$/;

function cleanIp(value: string | null | undefined): string | null {
  if (!value) return null;
  const ip = value.trim().replace(/^\[|\]$/g, "").split("%")[0].slice(0, 64);
  return IP_CHARS_RE.test(ip) ? ip : null;
}

/**
 * Rate-limit identity. `x-real-ip` is set by the platform proxy (Vercel)
 * to the connecting client; otherwise the LAST `x-forwarded-for` entry is
 * the one appended by the closest proxy. The first XFF entry is whatever
 * the client claimed and must not be trusted — rotating it would reset
 * the per-IP try-on budget and burn Clothsy credits.
 */
export function clientIpFromHeaders(headers: Headers): string {
  const real = cleanIp(headers.get("x-real-ip"));
  if (real) return real;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",");
    const last = cleanIp(parts[parts.length - 1]);
    if (last) return last;
  }
  return "unknown";
}

/**
 * True when a browser POST clearly comes from another site. The studio is
 * same-origin only; a cross-site multipart form (simple request, no CORS
 * preflight) must not be able to spend try-on credits from a visitor's
 * browser. Requests without Origin/Sec-Fetch-Site (curl, judges' scripts)
 * are allowed — they gain nothing a direct caller could not do anyway,
 * and the per-IP rate limit still applies.
 */
export function isCrossOriginRequest(headers: Headers, requestUrl: string): boolean {
  const fetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site" || fetchSite === "same-site") return true;
  const origin = headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true; // e.g. Origin: null (sandboxed iframe)
  }
  const host = headers.get("host")?.trim() || safeHost(requestUrl);
  return !host || originHost !== host;
}

function safeHost(url: string): string | null {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/** Strip control/bidi-format characters and cap length for titles/names. */
export function sanitiseDisplayText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}
