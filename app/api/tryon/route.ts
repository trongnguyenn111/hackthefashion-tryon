import { NextResponse } from "next/server";
import {
  ClothsyApiError,
  friendlyErrorMessage,
  friendlyFailureReason,
  getApiKey,
  getTryOnStatus,
  isLiveMode,
  startTryOn,
  uploadImage,
} from "@/lib/clothsy";
import {
  clientIpFromHeaders,
  isAllowedGarmentImageUrl,
  isAllowedPersonImageUrl,
  isCrossOriginRequest,
  sanitiseDisplayText,
  sniffImageType,
  stripImageMetadata,
} from "@/lib/tryonApiSecurity";

// ASYNC TRY-ON FLOW (live mode)
//   POST /api/tryon       → upload photo(s) to Clothsy, create the try-on with
//                           POST /tryons (async), answer 202 IMMEDIATELY with
//                           { ok, mode: "live", pending: true, tryOnId, status: "pending" }.
//   GET  /api/tryon?id=…  → one status check (GET /tryons/{id}); always 200 with
//                           { status: "pending" | "success" | "failed", resultUrl,
//                             message, tryOnId } — the browser polls it every 3 s.
// No request waits for the image to render. Worst case for POST is
// 2 uploads × 20 s + 15 s create = 55 s, inside the Vercel Hobby cap below;
// a status check is capped at 10 s.
export const maxDuration = 60;

const MAX_FILE_BYTES = 4 * 1024 * 1024;
// Two 4 MB files + multipart overhead; rejected from Content-Length before
// the body is parsed into memory.
const MAX_BODY_BYTES = 8.5 * 1024 * 1024;
const UPLOAD_TIMEOUT_MS = 20_000; // per image upload to Clothsy
const START_TIMEOUT_MS = 15_000; // POST /tryons only has to ACCEPT the job

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Every API answer is no-store: the mock response echoes the shopper's own
// photo as a data URL and live answers carry a personal result link —
// neither may sit in a browser/proxy cache.
function json(body: unknown, init?: { status?: number; headers?: Record<string, string> }) {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { "Cache-Control": "no-store", ...init?.headers },
  });
}

function badRequest(message: string) {
  return json({ ok: false, error: message }, { status: 400 });
}

// --- Rate limiting (in-memory, per IP) ------------------------------------
// Protects the 100-credit Clothsy key from being burned by spam once live.
// Live mode is stricter (each try-on costs a real credit); mock mode is
// looser so judges can click around freely. Limits are per IP per window.
// Status polling (GET ?id=…) has its own, separate budget: it costs no
// credit, but it does call Clothsy, so it is capped too.
// NOTE: in-memory state resets on each cold start / deploy and does not
// share across Vercel instances — good enough for a hackathon demo; a
// production shop would use Upstash/Vercel KV instead.
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MOCK = 10; // try-ons / IP / 10 min in mock mode
const RATE_LIMIT_LIVE = 5; // try-ons / IP / 10 min in live mode (costs credit)
const STATUS_WINDOW_MS = 60 * 1000; // 1 minute
const STATUS_LIMIT = 40; // status checks / IP / minute (UI polls every 3 s ≈ 20/min)
const rateHits = new Map<string, number[]>();
const statusHits = new Map<string, number[]>();

function clientIp(request: Request): string {
  return clientIpFromHeaders(request.headers);
}

interface RateLimitResult {
  limited: boolean;
  retryAfterSec: number;
  limit: number;
}

/** Sliding-window limiter over an in-memory map of hit timestamps per IP. */
function slidingWindowCheck(
  store: Map<string, number[]>,
  ip: string,
  limit: number,
  windowMs: number,
  recordHit: boolean,
): RateLimitResult {
  const now = Date.now();
  const hits = (store.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    store.set(ip, hits);
    const oldest = hits[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { limited: true, retryAfterSec, limit };
  }
  if (recordHit) {
    hits.push(now);
    store.set(ip, hits);
    // Prune stale entries so the map cannot grow unboundedly.
    if (store.size > 5000) {
      for (const [k, v] of store) {
        if (v.length === 0 || now - (v[v.length - 1] ?? 0) >= windowMs) store.delete(k);
      }
    }
  }
  return { limited: false, retryAfterSec: 0, limit };
}

function rateLimitCheck(request: Request, recordHit: boolean): RateLimitResult {
  const limit = isLiveMode() ? RATE_LIMIT_LIVE : RATE_LIMIT_MOCK;
  return slidingWindowCheck(rateHits, clientIp(request), limit, RATE_WINDOW_MS, recordHit);
}

function rateLimitResponse(rl: RateLimitResult) {
  return json(
    {
      ok: false,
      error: `Too many try-ons from this address — please wait ${Math.ceil(rl.retryAfterSec / 60)} minute(s) and try again. (Limit: ${rl.limit} try-ons per 10 minutes.)`,
      code: "RATE_LIMITED_LOCAL",
      retryAfterSec: rl.retryAfterSec,
    },
    { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
  );
}

function clothsyErrorResponse(err: ClothsyApiError) {
  const status = err.status >= 400 && err.status < 600 ? err.status : 502;
  return json(
    { ok: false, mode: "live", error: friendlyErrorMessage(err.code), code: err.code },
    { status },
  );
}

export async function POST(request: Request) {
  // A cross-site form/fetch must not spend try-on credits from a visitor's
  // browser; the studio itself is same-origin (see tryonApiSecurity).
  if (isCrossOriginRequest(request.headers, request.url)) {
    return json({ ok: false, error: "Cross-origin try-on requests are not accepted." }, { status: 403 });
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return json(
      { ok: false, error: "Uploaded photos are too large. Please use JPEG or PNG images under 4 MB each." },
      { status: 413 },
    );
  }
  const preRl = rateLimitCheck(request, false);
  if (preRl.limited) {
    return rateLimitResponse(preRl);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Expected a multipart form with a person photo and a garment.");
  }

  if (form.get("consent") !== "true") {
    return badRequest("Please confirm the consent checkbox: the person in the photo is an adult who agreed to this try-on.");
  }

  const titleRaw = form.get("title");
  const title =
    (typeof titleRaw === "string" ? sanitiseDisplayText(titleRaw, 120) : "") || "Garment";
  const personEntry = form.get("person");
  const garmentEntry = form.get("garment");
  const personFile = personEntry instanceof File ? personEntry : null;
  const garmentFile = garmentEntry instanceof File ? garmentEntry : null;
  const personUrlRaw = form.get("personImageUrl");
  const garmentUrlRaw = form.get("garmentImageUrl");
  const personImageUrl = typeof personUrlRaw === "string" && personUrlRaw.length > 0 ? personUrlRaw : undefined;
  const garmentImageUrl = typeof garmentUrlRaw === "string" && garmentUrlRaw.length > 0 ? garmentUrlRaw : undefined;

  // URL inputs are allowlisted to exactly what the studio sends: a bundled
  // sample person photo or a catalogue garment photo. Arbitrary https URLs
  // (incl. private-IP literals) are never handed to Clothsy to fetch or
  // echoed to the browser in mock mode; custom photos go through upload.
  if (personImageUrl && !isAllowedPersonImageUrl(personImageUrl)) {
    return badRequest("Person photo URL must be one of the sample photos — or upload your own photo.");
  }
  if (garmentImageUrl && !isAllowedGarmentImageUrl(garmentImageUrl)) {
    return badRequest("Garment photo URL must be a catalogue piece — or upload your own garment photo.");
  }

  // --- Validate the person photo -------------------------------------------
  // Read each uploaded file ONCE and reuse the bytes (live upload + mock).
  // Type comes from magic bytes, not the declared multipart MIME type, and
  // EXIF/text metadata is stripped before the bytes go anywhere (mock echo
  // back to the browser, or upload to Clothsy). Upload filenames are never
  // forwarded — they can carry the shopper's name.
  let personBytes: Uint8Array | null = null;
  let personType = "";
  if (personFile && personFile.size > 0) {
    if (personFile.size > MAX_FILE_BYTES) return badRequest("Person photo must be 4 MB or smaller.");
    const raw = new Uint8Array(await personFile.arrayBuffer());
    const sniffed = sniffImageType(raw);
    if (!sniffed) return badRequest("Person photo must be a JPEG or PNG.");
    personType = sniffed;
    personBytes = stripImageMetadata(raw, sniffed);
  } else if (!personImageUrl) {
    return badRequest("Please upload your photo or pick a sample photo.");
  }

  const hasGarmentFile = Boolean(garmentFile && garmentFile.size > 0);
  if (!hasGarmentFile && !garmentImageUrl) {
    return badRequest("Please choose a garment to try on.");
  }
  let garmentBytes: Uint8Array | null = null;
  let garmentType = "";
  if (garmentFile && garmentFile.size > 0) {
    if (garmentFile.size > MAX_FILE_BYTES) return badRequest("Garment photo must be 4 MB or smaller.");
    const raw = new Uint8Array(await garmentFile.arrayBuffer());
    const sniffed = sniffImageType(raw);
    if (!sniffed) return badRequest("Garment photo must be a JPEG or PNG.");
    garmentType = sniffed;
    garmentBytes = stripImageMetadata(raw, sniffed);
  }

  // Record the rate-limit hit only after validation passes so 400 mistakes
  // (missing consent, oversized file) don't burn the shopper's try-on quota.
  const rl = rateLimitCheck(request, true);
  if (rl.limited) {
    return rateLimitResponse(rl);
  }

  // --- MOCK MODE: no API key yet -------------------------------------------
  // Lets anyone test the whole experience end to end. The "result" is the
  // shopper's own photo — the CLIENT composites a clearly labelled
  // SIMULATED preview (person + garment overlay) from it. No real AI try-on.
  // Mock answers synchronously (200 + resultUrl); only live mode is async.
  if (!isLiveMode()) {
    await sleep(3500);
    const personDataUrl =
      personBytes !== null
        ? `data:${personType};base64,${Buffer.from(personBytes).toString("base64")}`
        : undefined;
    return json({
      ok: true,
      mode: "mock",
      resultUrl: personDataUrl ?? personImageUrl,
      garmentImageUrl: garmentImageUrl ?? null,
      title,
      message:
        "Demo mode: this is a simulated preview, not a real AI try-on. Add a Clothsy API key to see the real AI result.",
    });
  }

  // --- LIVE MODE: Clothsy API, server-side only, ASYNC ----------------------
  // Upload (≤ 20 s each) → create the try-on (≤ 15 s) → 202 straight away.
  // The image is rendered by Clothsy in the background; the browser polls
  // GET /api/tryon?id=… for the result.
  try {
    let personImageId: string | undefined;
    if (personBytes !== null) {
      personImageId = await uploadImage(
        personBytes,
        personType,
        personType === "image/png" ? "person.png" : "person.jpg",
        UPLOAD_TIMEOUT_MS,
      );
    }

    let garmentImageId: string | undefined;
    if (garmentBytes !== null) {
      garmentImageId = await uploadImage(
        garmentBytes,
        garmentType,
        garmentType === "image/png" ? "garment.png" : "garment.jpg",
        UPLOAD_TIMEOUT_MS,
      );
    }

    const tryOnId = await startTryOn(
      {
        personImageId,
        personImageUrl: personImageId ? undefined : personImageUrl,
        garmentImageId,
        garmentImageUrl: garmentImageId ? undefined : garmentImageUrl,
        title,
      },
      START_TIMEOUT_MS,
    );

    return json(
      {
        ok: true,
        mode: "live",
        pending: true,
        tryOnId,
        status: "pending",
        title,
        message: "Try-on accepted — the AI is generating your image.",
      },
      { status: 202 },
    );
  } catch (err) {
    if (err instanceof ClothsyApiError) return clothsyErrorResponse(err);
    console.error("Try-on failed:", err instanceof Error ? err.name : typeof err);
    return json(
      { ok: false, mode: "live", error: "Something went wrong while creating the try-on. Please try again." },
      { status: 500 },
    );
  }
}

// Without ?id: small helper so the UI can show whether it is live or demo —
// without ever exposing the key itself.
// With ?id=<tryOnId>: ONE status check of an async live try-on. A known
// try-on always answers 200 — pending, success AND failed — so callers must
// check `status`, not the HTTP code. Non-200 only means the check itself
// could not be done (bad id, rate limit, Clothsy unreachable/timeout).
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
      return badRequest("Invalid try-on id.");
    }
    if (!isLiveMode()) {
      return json({ ok: false, error: "No live try-on to check in demo mode." }, { status: 400 });
    }
    const srl = slidingWindowCheck(statusHits, clientIp(request), STATUS_LIMIT, STATUS_WINDOW_MS, true);
    if (srl.limited) {
      return json(
        {
          ok: false,
          error: `Checking too often — please wait ${srl.retryAfterSec} s. (Limit: ${STATUS_LIMIT} status checks per minute.)`,
          code: "STATUS_RATE_LIMITED",
          retryAfterSec: srl.retryAfterSec,
          tryOnId: id,
        },
        { status: 429, headers: { "Retry-After": String(srl.retryAfterSec) } },
      );
    }
    try {
      const result = await getTryOnStatus(id);
      const tryOnId = result.id || id;
      if (result.status === "pending") {
        return json(
          {
            ok: true,
            mode: "live",
            status: "pending",
            resultUrl: null,
            tryOnId,
            message: "The AI is still generating your try-on…",
          },
        );
      }
      if (result.status === "success" && result.resultUrl) {
        return json(
          {
            ok: true,
            mode: "live",
            status: "success",
            resultUrl: result.resultUrl,
            tryOnId,
            message: "AI-generated try-on image. Result link works for 24 hours.",
          },
        );
      }
      // Failed (or "success" with no image link — logged in lib/clothsy.ts).
      // Only a known Clothsy error code is translated; raw upstream wording
      // is never echoed to the browser.
      const friendly = result.message ? (friendlyFailureReason(result.message) ?? "") : "";
      const reason = friendly ? (/[.!?]$/.test(friendly) ? friendly : `${friendly}.`) : null;
      return json(
        {
          ok: true,
          mode: "live",
          status: "failed",
          resultUrl: null,
          tryOnId,
          message: reason
            ? `The try-on could not be completed: ${reason} Failed try-ons are refunded automatically, so you can try again.`
            : "The try-on could not be completed. Failed try-ons are refunded automatically — try again with a clear, full-length, front-facing photo.",
        },
      );
    } catch (err) {
      if (err instanceof ClothsyApiError) return clothsyErrorResponse(err);
      console.error("Try-on status check failed:", err instanceof Error ? err.name : typeof err);
      return json({ ok: false, mode: "live", error: "Could not check the try-on status." }, { status: 500 });
    }
  }
  return json({ mode: isLiveMode() ? "live" : "mock", hasKey: getApiKey() !== null });
}
