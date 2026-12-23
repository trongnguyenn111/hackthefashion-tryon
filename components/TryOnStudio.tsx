"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import BeforeAfter from "@/components/BeforeAfter";
// Comparison modal: split out of the studio's initial bundle, mounted on
// first open and kept mounted so its view state persists (TryOn r14).
const TryOnCompareModal = dynamic(
  () => import("@/components/TryOnCompareModal"),
  { ssr: false },
);
import { PRODUCTS, SAMPLE_PEOPLE, getProduct, type Product } from "@/lib/products";
import ProductSource from "@/components/ProductSource";
import { resolveProductSource, visualizationDisclaimer } from "@/lib/productSource";
import { formatPrice } from "@/lib/formatPrice";
import { getStoredSamplePhoto, setStoredSamplePhoto, clearStoredSamplePhoto } from "@/lib/personPhoto";
import SizePills from "@/components/SizePills";
import { defaultSizeFor, useCart } from "@/lib/cart";
import {
  LIVE_LINK_TTL_MS,
  createCompactThumbnail,
  useTryOnHistory,
} from "@/lib/tryOnHistory";
import { shareTryOnResult } from "@/lib/shareTryOn";

// Try-on lifecycle in the UI:
//   working  → POST /api/tryon in flight (mock: whole simulated run; live:
//              upload + create the async try-on, answered with 202 + tryOnId)
//   pending  → live only: auto-polling GET /api/tryon?id=… every 3 s
//   timeout  → live only: auto-polling gave up (or a check failed hard);
//              shows the try-on id + a manual "Check status" button
//   done / error → final states
type Phase = "idle" | "working" | "pending" | "timeout" | "done" | "error";
type HistorySaveStatus = "idle" | "saving" | "saved" | "failed";

const PROGRESS_STEPS = [
  "Uploading your photo securely…",
  "Placing the garment on you…",
  "Adjusting the fit and drape…",
  "Rendering the final look…",
];

/** Live try-on checklist shown while polling. */
const LIVE_STEPS = ["Photo uploaded", "Try-on accepted by Clothsy", "AI is generating your look", "Result ready"];

/**
 * One-tap guided demo (TryOn r2): a stock sample photo + one real catalogue
 * garment that carries a verified original-listing URL, composited entirely
 * in the browser as a clearly labelled SIMULATED preview. It never calls
 * /api/tryon or Clothsy and spends no credit, in live mode too.
 */
const GUIDED_DEMO_PERSON = SAMPLE_PEOPLE[1]; // Sample — Maya (Pexels, full-length)
const GUIDED_DEMO_PRODUCT = getProduct("lomon-sherpa-fleece-vest");

const POLL_INTERVAL_MS = 3_000; // how often the browser checks GET /api/tryon?id=…
const MAX_POLL_MS = 150_000; // stop auto-polling after ~2½ minutes

interface TryOnResponse {
  ok: boolean;
  mode?: "live" | "mock";
  resultUrl?: string;
  garmentImageUrl?: string | null;
  title?: string;
  message?: string;
  error?: string;
  pending?: boolean;
  tryOnId?: string;
  code?: string;
  status?: "pending" | "success" | "failed";
}

/** GET /api/tryon?id=… body. 200 for pending/success/failed — check `status`. */
interface StatusResponse {
  ok: boolean;
  status?: "pending" | "success" | "failed";
  resultUrl?: string | null;
  message?: string;
  tryOnId?: string;
  error?: string;
}

type StatusOutcome =
  | { kind: "success"; resultUrl: string; tryOnId: string; message?: string }
  | { kind: "failed"; message: string }
  | { kind: "pending" }
  /** Transient problem (network, 5xx, 429): keep polling, after `retryAfterMs`. */
  | { kind: "retry"; message: string; retryAfterMs: number }
  /** The check itself is rejected (e.g. unknown id): stop auto-polling. */
  | { kind: "fatal"; message: string };

/** ONE status check of an async live try-on. Never re-submits the try-on. */
async function checkStatusOnce(tryOnId: string, signal?: AbortSignal): Promise<StatusOutcome> {
  let res: Response;
  try {
    res = await fetch(`/api/tryon?id=${encodeURIComponent(tryOnId)}`, { cache: "no-store", signal });
  } catch {
    return { kind: "retry", message: "Connection hiccup — still checking…", retryAfterMs: POLL_INTERVAL_MS };
  }
  const data = (await res.json().catch(() => null)) as StatusResponse | null;
  if (res.status === 200 && data?.status) {
    if (data.status === "success" && data.resultUrl) {
      return { kind: "success", resultUrl: data.resultUrl, tryOnId: data.tryOnId ?? tryOnId, message: data.message };
    }
    if (data.status === "failed") {
      return { kind: "failed", message: data.message ?? "The try-on could not be completed. Please try again." };
    }
    return { kind: "pending" };
  }
  if (res.status === 429) {
    const retryAfterSec = Number(res.headers.get("Retry-After")) || 10;
    return {
      kind: "retry",
      message: "Checking a little less often to stay within the limit…",
      retryAfterMs: Math.max(POLL_INTERVAL_MS, retryAfterSec * 1000),
    };
  }
  if (res.status >= 500) {
    return {
      kind: "retry",
      message: data?.error ?? "The try-on service is slow to answer — still checking…",
      retryAfterMs: POLL_INTERVAL_MS,
    };
  }
  return { kind: "fatal", message: data?.error ?? "Could not check the try-on status." };
}

function liveResultFrom(outcome: { resultUrl: string; tryOnId: string; message?: string }, title: string): TryOnResponse {
  return {
    ok: true,
    mode: "live",
    status: "success",
    resultUrl: outcome.resultUrl,
    tryOnId: outcome.tryOnId,
    title,
    message:
      "AI-generated try-on image hosted by Clothsy. Result link works for up to 24 hours (may expire sooner).",
  };
}

function formatElapsed(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function loadImage(src: string, timeoutMs = 8000): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image(); // window.Image — the next/image import shadows the global
    img.crossOrigin = "anonymous";
    // Fail fast: on a slow/flaky network a hung image load would otherwise
    // leave the user staring at "Building your simulated preview…" forever
    // while the Download button is already visible. 8s is enough for the
    // small sample/garment images; on timeout the UI falls back to the
    // side-by-side before/after view.
    const timer = window.setTimeout(() => {
      img.src = "";
      reject(new Error(`Timed out loading image: ${src.slice(0, 80)}`));
    }, timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error(`Could not load image: ${src.slice(0, 80)}`));
    };
    img.src = src;
  });
}

/**
 * Build the MOCK "simulated preview": the shopper's photo with the garment
 * image composited over the body (paper-doll style), clearly labelled
 * SIMULATED — NOT AI. This is an illustration so a 30-second demo still
 * shows the garment "on the person"; it is never presented as a real AI
 * try-on. Returns null when either image cannot be loaded (e.g. CORS) so
 * the UI can fall back to a side-by-side before/after view.
 */
async function buildSimulatedPreview(personSrc: string, garmentSrc: string, category: string | undefined): Promise<string> {
  const [person, garment] = await Promise.all([loadImage(personSrc), loadImage(garmentSrc)]);
  const pw = person.naturalWidth || 900;
  const ph = person.naturalHeight || 1200;
  const gnw = garment.naturalWidth || 900;
  const gnh = garment.naturalHeight || 1200;
  const width = Math.min(900, pw);
  const height = Math.max(240, Math.round((width * ph) / pw));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  // Person photo, cover-fit.
  const scale = Math.max(width / pw, height / ph);
  const dw = pw * scale;
  const dh = ph * scale;
  ctx.drawImage(person, (width - dw) / 2, (height - dh) / 2, dw, dh);
  // Reserve top bar space so the garment overlay never hides under the label
  // or clips off-canvas on landscape / square photos.
  const barH = Math.max(28, Math.round(height * 0.045));
  const margin = Math.max(8, Math.round(height * 0.03));
  let drewAccessory = false;
  if (category === "Accessories") {
    try {
      let aw = width * 0.4;
      let ah = (aw * gnh) / gnw;
      const ay = barH + Math.max(6, Math.round(height * 0.01));
      const maxAh = Math.max(60, height - ay - margin);
      if (ah > maxAh) {
        const fit = maxAh / ah;
        aw *= fit;
        ah = maxAh;
      }
      const ax = (width - aw) / 2;
      const offW = Math.max(1, Math.round(aw));
      const offH = Math.max(1, Math.round(ah));
      const off = document.createElement("canvas");
      off.width = offW;
      off.height = offH;
      const offCtx = off.getContext("2d");
      if (!offCtx) throw new Error("No 2D context");
      offCtx.drawImage(garment, 0, 0, offW, offH);
      const imageData = offCtx.getImageData(0, 0, offW, offH);
      const pixels = imageData.data;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] > 242 && pixels[i + 1] > 242 && pixels[i + 2] > 242) {
          pixels[i + 3] = 0;
        }
      }
      offCtx.putImageData(imageData, 0, 0);
      ctx.drawImage(off, ax, ay, aw, ah);
      drewAccessory = true;
    } catch {
      // Fall back to the standard card overlay below (e.g. CORS-tainted canvas).
    }
  }
  if (!drewAccessory) {
    let gw = width * (category === "Shoes" ? 0.55 : 0.6);
    let gh = (gw * gnh) / gnw;
    const targetTop =
      category === "Shoes"
        ? height - gh - margin
        : category === "Bottoms"
          ? Math.max(barH + margin, height * 0.48)
          : Math.max(barH + margin, height * 0.24);
    const maxGh =
      category === "Shoes"
        ? Math.max(60, Math.min(height * 0.45, height - barH - margin * 2))
        : Math.max(60, height - targetTop - margin);
    if (gh > maxGh) {
      const fit = maxGh / gh;
      gw *= fit;
      gh = maxGh;
    }
    const gx = (width - gw) / 2;
    const gyRaw = category === "Shoes" ? height - gh - margin : targetTop;
    const gy = Math.max(barH + margin, Math.min(height - gh - margin, gyRaw));
    ctx.save();
    ctx.globalAlpha = 0.97;
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const radius = Math.min(14, gw / 4, gh / 4);
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, radius);
    ctx.clip();
    ctx.drawImage(garment, gx, gy, gw, gh);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, radius);
    ctx.stroke();
  }
  // Label baked into the image so a screenshot can never be mistaken for AI.
  ctx.fillStyle = "rgba(251,191,36,0.95)";
  ctx.fillRect(0, 0, width, barH);
  ctx.fillStyle = "#451a03";
  ctx.font = `bold ${Math.round(barH * 0.52)}px sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText("SIMULATED PREVIEW — NOT AI", 12, barH / 2 + 1, Math.max(60, width - 24));
  return canvas.toDataURL("image/jpeg", 0.9);
}

/**
 * One BIG upload button shared by the two studio cards (person photo +
 * garment photo). Full-width inside its card, generous padding, an upload
 * icon (or the current thumbnail once a file is set), a clear label and a
 * short sublabel. Purely presentational — the parent owns the hidden input
 * and the click handler.
 */
function UploadButton({
  label,
  sublabel,
  preview,
  onClick,
  id,
  className = "",
}: {
  label: string;
  sublabel: string;
  preview?: string | null;
  onClick: () => void;
  id?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-ink/25 bg-white px-4 py-5 text-left transition hover:border-accent hover:bg-accent/5 active:scale-[0.99] ${className}`}
    >
      {preview ? (
        <SafeImage
          src={preview}
          alt=""
          width={40}
          height={40}
          sizes="40px"
          className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-ink/10"
        />
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-ink"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="mt-0.5 block text-xs text-ink/65">{sublabel}</span>
      </span>
    </button>
  );
}

export default function TryOnStudio({
  preselected,
  look,
  idPrefix = "",
}: {
  preselected?: Product;
  /** Look mode: try a whole outfit piece by piece, keeping the same photo. */
  look?: { name: string; products: Product[] };
  /** Optional prefix for element ids when multiple studios render on one page. */
  idPrefix?: string;
}) {
  const [personFile, setPersonFile] = useState<File | null>(null);
  const [personPreview, setPersonPreview] = useState<string | null>(null);
  const [personSampleUrl, setPersonSampleUrl] = useState<string | null>(null);
  const [garment, setGarment] = useState<Product | null>(preselected ?? look?.products[0] ?? null);
  const [garmentFile, setGarmentFile] = useState<File | null>(null);
  const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<TryOnResponse | null>(null);
  // Bumped on every new result, so the mock composite effect re-runs even when
  // a re-try returns the same resultUrl string (same person + same garment).
  const [resultSeq, setResultSeq] = useState(0);
  // Size chosen in the result panel, tied to the garment it was picked for.
  // Cleared wherever the garment changes, so each garment starts at its default.
  const [sizeChoice, setSizeChoice] = useState<{ id: string; size: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "mock" | null>(null);
  const [simulatedUrl, setSimulatedUrl] = useState<string | null>(null);
  const [simulatedFailed, setSimulatedFailed] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [historySaveStatus, setHistorySaveStatus] = useState<HistorySaveStatus>("idle");
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareMounted, setCompareMounted] = useState(false);
  if (compareOpen && !compareMounted) setCompareMounted(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pollNote, setPollNote] = useState<string | null>(null);
  // Look mode: which piece of the outfit is being tried, and finished pieces.
  const [lookIndex, setLookIndex] = useState(0);
  const [lookResults, setLookResults] = useState<
    { product: Product; result: TryOnResponse; simulatedUrl: string | null }[]
  >([]);
  const { addItem, addLook } = useCart();
  const {
    count: historyCount,
    storageNotice,
    dismissStorageNotice,
    addEntry: addHistoryEntry,
    attachThumbnail: attachHistoryThumbnail,
  } = useTryOnHistory();
  const personInputRef = useRef<HTMLInputElement>(null);
  const garmentInputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef(0); // when the shopper clicked "Try on"
  const pollStartedRef = useRef(0); // when auto-polling began (202 received)
  const pendingTitleRef = useRef("Garment");
  const pendingGarmentRef = useRef<Product | null>(null);
  const activeRunIdRef = useRef(0);
  const savedRunsRef = useRef<Set<string>>(new Set());
  const shareTimerRef = useRef<number | null>(null);
  const resultColRef = useRef<HTMLDivElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  function focusResult() {
    resultHeadingRef.current?.focus();
  }

  /** Save a completed live try-on once into local "My Try-Ons" history, anchoring
   *  expiry conservatively to when the try-on job started (so late manual status checks
   *  never show an optimistic 24h countdown), then best-effort cache a compact thumbnail. */
  const recordLiveHistory = useCallback(
    (outcome: { resultUrl: string; tryOnId: string }, title: string) => {
      const dedupeKey = `live:${outcome.tryOnId}`;
      if (savedRunsRef.current.has(dedupeKey)) return;
      savedRunsRef.current.add(dedupeKey);

      const submittedProduct = pendingGarmentRef.current;
      const now = Date.now();
      const jobAnchor =
        pollStartedRef.current > 0
          ? pollStartedRef.current
          : startedAtRef.current > 0
            ? startedAtRef.current
            : now;
      const conservativeAnchor = Math.min(jobAnchor, now);

      const saved = addHistoryEntry({
        mode: "live",
        createdAt: now,
        expiresAt: conservativeAnchor + LIVE_LINK_TTL_MS,
        expiryExact: false,
        tryOnId: outcome.tryOnId,
        productId: submittedProduct?.id ?? null,
        productName: submittedProduct?.name ?? title,
        productBrand: submittedProduct?.brand ?? null,
        productPrice: submittedProduct?.price ?? null,
        productCategory: submittedProduct?.category ?? null,
        garmentImageUrl: submittedProduct?.image ?? null,
        resultUrl: outcome.resultUrl,
        thumbnailDataUrl: null,
      });

      setHistorySaveStatus(saved.persisted ? "saved" : "failed");

      if (saved.id) {
        const targetId = saved.id;
        void createCompactThumbnail(outcome.resultUrl).then((thumb) => {
          if (thumb) attachHistoryThumbnail(targetId, thumb);
        });
      }
    },
    [addHistoryEntry, attachHistoryThumbnail],
  );

  useEffect(() => {
    return () => {
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    };
  }, []);

  useEffect(() => {
    fetch("/api/tryon")
      .then((r) => r.json())
      .then((d: { mode: "live" | "mock" }) => setMode(d.mode))
      .catch(() => setMode("mock"));
  }, []);

  // On mount, read the persisted sample-photo from sessionStorage and apply it
  // if no person has been selected yet. This runs only on the client and after
  // hydration so it never causes a hydration mismatch (it's a no-op if person
  // state is already populated).
  useEffect(() => {
      const stored = getStoredSamplePhoto();
      if (stored && !personPreview && !personSampleUrl) {
        applySample(stored);
      }
    }, [personPreview, personSampleUrl]);

  useEffect(() => {
    if (phase !== "working") return;
    const t = setInterval(() => setStep((s) => (s + 1) % PROGRESS_STEPS.length), 3500);
    return () => clearInterval(t);
  }, [phase]);

  // Narrow viewports stack inputs above the result, so the spinner would be
  // below the fold after tapping "Try on". Scroll to it once, at "working"
  // start only. Desktop (lg, ≥1024px) is side by side: no scroll there.
  useEffect(() => {
    if (phase !== "working" || window.innerWidth >= 1024) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultColRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [phase]);

  // Elapsed-time counter while a try-on is being created or polled.
  useEffect(() => {
    if (phase !== "working" && phase !== "pending") return;
    const t = setInterval(() => setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Live async flow: once POST /api/tryon answered 202 with a try-on id,
  // poll GET /api/tryon?id=… every 3 s until success / failed, giving up
  // after MAX_POLL_MS (→ "timeout" phase with a manual Check status button).
  // Polling never re-submits the try-on, so it never spends another credit.
  useEffect(() => {
    if (phase !== "pending" || !pendingId) return;
    const id = pendingId;
    const controller = new AbortController();
    const deadline = pollStartedRef.current + MAX_POLL_MS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const schedule = (ms: number) => {
      if (Date.now() + ms > deadline) {
        setPollNote(null);
        setPhase("timeout");
        focusResult();
        return;
      }
      timer = setTimeout(() => void tick(), ms);
    };

    async function tick() {
      const outcome = await checkStatusOnce(id, controller.signal);
      if (cancelled) return;
      switch (outcome.kind) {
        case "success":
          setResult(liveResultFrom(outcome, pendingTitleRef.current));
          recordLiveHistory(outcome, pendingTitleRef.current);
          setResultSeq((n) => n + 1);
          setPendingId(null);
          setPollNote(null);
          setPhase("done");
          focusResult();
          return;
        case "failed":
          setPendingId(null);
          setPollNote(null);
          setError(outcome.message);
          setPhase("error");
          focusResult();
          return;
        case "fatal":
          setPollNote(null);
          setError(outcome.message);
          setPhase("timeout");
          focusResult();
          return;
        case "retry":
          setPollNote(outcome.message);
          schedule(outcome.retryAfterMs);
          return;
        case "pending":
          setPollNote(null);
          schedule(POLL_INTERVAL_MS);
          return;
      }
    }

    timer = setTimeout(() => void tick(), POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [phase, pendingId, recordLiveHistory]);

  // Mock mode: composite a SIMULATED preview (person + garment overlay)
  // once the server returns the person's photo. Never for live results.
  // Also records the completed simulated run into local "My Try-Ons" history
  // once per run (with a compact thumbnail of the SIMULATED composite — never
  // saving the shopper's raw original photo as a result URL).
  useEffect(() => {
    if (result?.mode !== "mock" || !result.resultUrl) return;
    const submittedProduct = pendingGarmentRef.current ?? garment;
    const title = result.title ?? submittedProduct?.name ?? "Garment";
    const runKey = `mock:${activeRunIdRef.current}:${resultSeq}`;
    let cancelled = false;

    const saveMockOnce = (thumbnailDataUrl: string | null) => {
      if (cancelled || savedRunsRef.current.has(runKey)) return;
      savedRunsRef.current.add(runKey);
      const saved = addHistoryEntry({
        mode: "mock",
        createdAt: Date.now(),
        expiresAt: null,
        tryOnId: null,
        productId: submittedProduct?.id ?? null,
        productName: submittedProduct?.name ?? title,
        productBrand: submittedProduct?.brand ?? null,
        productPrice: submittedProduct?.price ?? null,
        productCategory: submittedProduct?.category ?? null,
        garmentImageUrl: submittedProduct?.image ?? null,
        // Never persist the shopper's raw photo URL in resultUrl.
        resultUrl: null,
        thumbnailDataUrl,
      });
      setHistorySaveStatus(saved.persisted ? "saved" : "failed");
    };

    const garmentSrc = submittedProduct?.image ?? garmentPreview ?? result.garmentImageUrl ?? null;
    const personResultUrl = result.resultUrl;

    async function buildAndSave() {
      if (!garmentSrc) {
        await Promise.resolve();
        if (cancelled) return;
        setSimulatedFailed(true);
        saveMockOnce(null);
        return;
      }
      try {
        const url = await buildSimulatedPreview(personResultUrl, garmentSrc, submittedProduct?.category);
        if (cancelled) return;
        if (url) {
          setSimulatedUrl(url);
          const compactThumb = await createCompactThumbnail(url);
          if (!cancelled) saveMockOnce(compactThumb);
        } else {
          setSimulatedFailed(true);
          saveMockOnce(null);
        }
      } catch {
        if (!cancelled) {
          setSimulatedFailed(true);
          saveMockOnce(null);
        }
      }
    }

    void buildAndSave();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.resultUrl, result?.mode, resultSeq]);

  function onPersonFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Person photo must be a JPEG or PNG.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Person photo must be 4 MB or smaller.");
      return;
    }
    setPersonFile(file);
    clearStoredSamplePhoto();
    setPersonSampleUrl(null);
    const reader = new FileReader();
    reader.onload = () => setPersonPreview(reader.result as string);
    reader.readAsDataURL(file);
    setResult(null);
    setHistorySaveStatus("idle");
    setError(null);
  }

  function onGarmentFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Garment photo must be a JPEG or PNG.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Garment photo must be 4 MB or smaller.");
      return;
    }
    setGarmentFile(file);
    setGarment(null);
    setSizeChoice(null);
    const reader = new FileReader();
    reader.onload = () => setGarmentPreview(reader.result as string);
    reader.readAsDataURL(file);
    setResult(null);
    setHistorySaveStatus("idle");
    setError(null);
  }

  function applySample(url: string) {
    setPersonFile(null);
    setPersonPreview(url);
    setPersonSampleUrl(url);
    setResult(null);
    setHistorySaveStatus("idle");
    setError(null);
    setStoredSamplePhoto(url);
  }

  /**
   * Guided demo: sample photo + real catalogue garment → SIMULATED result in
   * one tap. Client-only by design — no fetch to /api/tryon, no Clothsy
   * call, no credit, no consent checkbox (no shopper photo is processed).
   * Reuses the mock-result effect, so the composite, SIMULATED labelling and
   * My Try-Ons history entry (with the stable productId) behave exactly like
   * a demo-mode try-on.
   */
  function runGuidedDemo() {
    if (!GUIDED_DEMO_PRODUCT || busy) return;
    const product = GUIDED_DEMO_PRODUCT;
    activeRunIdRef.current += 1;
    pendingGarmentRef.current = product;
    startedAtRef.current = Date.now();
    setPersonFile(null);
    setPersonPreview(GUIDED_DEMO_PERSON.url);
    setPersonSampleUrl(GUIDED_DEMO_PERSON.url);
    setStoredSamplePhoto(GUIDED_DEMO_PERSON.url);
    setGarment(product);
    setSizeChoice(null);
    setGarmentFile(null);
    setGarmentPreview(null);
    setElapsedSec(0);
    setStep(0);
    setError(null);
    setPollNote(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setShareNote(null);
    setHistorySaveStatus("saving");
    setCompareOpen(false);
    setPendingId(null);
    setResult({
      ok: true,
      mode: "mock",
      resultUrl: GUIDED_DEMO_PERSON.url,
      garmentImageUrl: product.image,
      title: product.name,
      message:
        "Guided demo — SIMULATED preview built in your browser from a sample photo. No photo was uploaded and Clothsy was not called.",
    });
    setResultSeq((n) => n + 1);
    setPhase("done");
    focusResult();
  }

  async function runTryOn() {
    if (!personFile && !personSampleUrl) {
      setError("Please upload your photo or pick a sample photo first.");
      return;
    }
    if (!garment && !garmentFile) {
      setError("Please choose a garment to try on.");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box — we need your OK before processing a photo of you.");
      return;
    }
    activeRunIdRef.current += 1;
    pendingGarmentRef.current = garment;
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setPhase("working");
    setStep(0);
    setError(null);
    setPollNote(null);
    setResult(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setShareNote(null);
    setHistorySaveStatus("idle");
    setCompareOpen(false);
    setPendingId(null);

    try {
      const form = new FormData();
      if (personFile) form.append("person", personFile);
      if (personSampleUrl) form.append("personImageUrl", personSampleUrl);
      if (garment) {
        form.append("garmentImageUrl", garment.image);
        form.append("title", garment.name);
      }
      if (garmentFile) {
        form.append("garment", garmentFile);
        // Never the filename: it can carry the shopper's name and would be
        // sent to Clothsy and saved in history as the product name.
        form.append("title", "Custom garment");
      }
      form.append("consent", "true");

      const res = await fetch("/api/tryon", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as TryOnResponse | null;
      if (!data) {
        throw new Error(
          res.status === 413
            ? "The uploaded photos are too large. Please use JPEG or PNG images under 4 MB."
            : "The try-on service returned an unexpected response. Please try again.",
        );
      }
      if (res.status === 202 && data.pending && data.tryOnId) {
        // Live mode is async: the server created the try-on and answered at
        // once with its id. The polling effect above takes it from here.
        const fallbackTitle =
          garment?.name ?? (garmentFile ? "Custom garment" : "Garment");
        pendingTitleRef.current = data.title ?? fallbackTitle;
        pollStartedRef.current = Date.now();
        setPendingId(data.tryOnId);
        setPhase("pending");
        return;
      }
      if (!res.ok || !data.ok || !data.resultUrl) {
        throw new Error(data.error ?? "The try-on failed. Please try again.");
      }
      setSimulatedUrl(null);
      setSimulatedFailed(false);
      setShareNote(null);
      setResult(data);
      setResultSeq((n) => n + 1);
      if (data.mode === "live" && data.tryOnId) {
        recordLiveHistory(
          { resultUrl: data.resultUrl, tryOnId: data.tryOnId },
          data.title ?? garment?.name ?? "Garment",
        );
      } else {
        setHistorySaveStatus("saving");
      }
      setPhase("done");
      focusResult();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The try-on failed. Please try again.");
      setPhase("error");
      focusResult();
    }
  }

  /** Manual "Check status" after auto-polling stopped: ONE check, never a re-submit. */
  async function checkPendingStatus() {
    if (!pendingId) return;
    setChecking(true);
    setError(null);
    setPollNote(null);
    try {
      const outcome = await checkStatusOnce(pendingId);
      switch (outcome.kind) {
        case "success":
          setResult(liveResultFrom(outcome, pendingTitleRef.current));
          recordLiveHistory(outcome, pendingTitleRef.current);
          setResultSeq((n) => n + 1);
          setPendingId(null);
          setPhase("done");
          focusResult();
          break;
        case "failed":
          setPendingId(null);
          setError(outcome.message);
          setPhase("error");
          focusResult();
          break;
        case "pending":
          setPollNote("Still processing — please check again in a few seconds.");
          break;
        case "retry":
          setPollNote(outcome.message);
          break;
        case "fatal":
          setError(outcome.message);
          break;
      }
    } finally {
      setChecking(false);
    }
  }

  /** Privacy-safe sharing: Web Share API when available, clipboard fallback.
   *  Never shares the shopper's original photo — only the result/product link
   *  and garment name (clearly labelled SIMULATED in mock mode). */
  async function shareResult() {
    if (!result?.resultUrl) return;
    const isMock = result.mode === "mock";
    const outcome = await shareTryOnResult({
      mode: isMock ? "mock" : "live",
      productName: garment?.name ?? result.title ?? "Velvet & Thread garment",
      productId: garment?.id ?? null,
      liveResultUrl: isMock ? null : result.resultUrl,
      expired: false,
    });
    if (outcome.status === "cancelled" || !outcome.message) return;
    setShareNote(outcome.message);
    if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    shareTimerRef.current = window.setTimeout(() => setShareNote(null), 3500);
  }

  function resetAll() {
    setPersonFile(null);
    clearStoredSamplePhoto();
    setPersonPreview(null);
    setPersonSampleUrl(null);
    setGarment(look?.products[0] ?? preselected ?? null);
    setSizeChoice(null);
    setGarmentFile(null);
    setGarmentPreview(null);
    setResult(null);
    setError(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setShareNote(null);
    setHistorySaveStatus("idle");
    setCompareOpen(false);
    setPendingId(null);
    setPollNote(null);
    setElapsedSec(0);
    setLookIndex(0);
    setLookResults([]);
    setPhase("idle");
    if (personInputRef.current) personInputRef.current.value = "";
    if (garmentInputRef.current) garmentInputRef.current.value = "";
  }

  /** Look mode: save the current piece's result, then jump to another piece. */
  function jumpToPiece(i: number) {
    if (!look) return;
    const piece = look.products[i];
    if (!piece) return;
    if (result && garment) {
      const entry = { product: garment, result, simulatedUrl };
      setLookResults((prev) => {
        const at = prev.findIndex((r) => r.product.id === garment.id);
        if (at >= 0) {
          const next = [...prev];
          next[at] = entry;
          return next;
        }
        return [...prev, entry];
      });
    }
    setLookIndex(i);
    setGarment(piece);
    setSizeChoice(null);
    setGarmentFile(null);
    setGarmentPreview(null);
    setResult(null);
    setError(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setShareNote(null);
    setHistorySaveStatus("idle");
    setCompareOpen(false);
    setPhase("idle");
  }

  /** Look mode: finished pieces + the current one, de-duplicated (current wins). */
  const lookTried = look
    ? (() => {
        const map = new Map<string, { product: Product; result: TryOnResponse; simulatedUrl: string | null }>();
        for (const r of lookResults) map.set(r.product.id, r);
        if (result && garment) map.set(garment.id, { product: garment, result, simulatedUrl });
        return look.products
          .map((p) => map.get(p.id))
          .filter((r): r is NonNullable<typeof r> => Boolean(r));
      })()
    : [];

  const nextUntriedIndex = look
    ? (() => {
        const triedIds = new Set(lookTried.map((t) => t.product.id));
        for (let offset = 1; offset <= look.products.length; offset++) {
          const idx = (lookIndex + offset) % look.products.length;
          if (!triedIds.has(look.products[idx].id)) return idx;
        }
        return -1;
      })()
    : -1;

  const garmentName = garment?.name ?? (garmentFile ? garmentFile.name : "—");
  // While a live try-on is in flight (or awaiting a manual status check),
  // block re-submits: a second POST would spend another credit.
  const activeSize = garment
    ? sizeChoice?.id === garment.id && garment.sizes.includes(sizeChoice.size)
      ? sizeChoice.size
      : defaultSizeFor(garment)
    : "";
  const busy = phase === "working" || phase === "pending" || phase === "timeout";

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(28,25,23,0.35)] sm:p-8">
      {/* Mode banner */}
      {mode === "mock" && (
        <div className="mb-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <strong>Demo mode.</strong> No Clothsy API key is configured yet, so try-ons return a
          clearly labelled <strong>simulated preview</strong> (your photo with the garment image
          placed over it as an illustration) — not a real AI try-on. Add{" "}
          <code className="rounded bg-amber-100 px-1 py-0.5">CLOTHSY_API_KEY</code> to switch to
          the real AI try-on — no code changes needed.
        </div>
      )}
      {mode === "live" && (
        <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <strong>Live mode.</strong> Connected to the Clothsy AI try-on API — results are real AI images.
        </div>
      )}

      {/* One-tap guided demo — home studio only (not on a product/look page,
          where it would swap the garment the shopper came for). */}
      {!preselected && !look && GUIDED_DEMO_PRODUCT && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/10">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">New here? Try the guided demo</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink/65">
              One tap runs {GUIDED_DEMO_PERSON.label} with the real catalogue piece{" "}
              {GUIDED_DEMO_PRODUCT.name} ({formatPrice(GUIDED_DEMO_PRODUCT.price)}) to a clearly
              labelled <strong>SIMULATED</strong> result — built in your browser, no upload and no
              Clothsy credit.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={runGuidedDemo}
              disabled={busy}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              ▶ Run guided demo (SIMULATED)
            </button>
            <Link
              href="/demo"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Judge demo checklist →
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        {/* Left: inputs */}
        <div className="space-y-7">
          {/* Steps 1 & 2 — two cards side by side on desktop, stacked on mobile */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            {/* Card 1 — your photo (required) */}
            <section className="rounded-3xl border border-ink/10 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">1</span>
                <h3 className="text-sm font-semibold text-ink">Your photo</h3>
                <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white">Required</span>
              </div>
              <p className="mt-1 text-sm text-ink/65">
                One adult, full-length, facing the camera, good light. Your original photo is used
                only for this try-on and is never saved on our server; derived result thumbnails are
                stored locally in this browser under My Try-Ons.
              </p>
              <UploadButton
                label={personPreview ? "Change photo" : "Upload your photo"}
                sublabel="JPEG or PNG, max 4 MB"
                preview={personPreview}
                onClick={() => personInputRef.current?.click()}
              />
              <input
                ref={personInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  onPersonFile(e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="self-center text-xs text-ink/65">No photo? Use a sample:</span>
                {SAMPLE_PEOPLE.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    aria-pressed={personSampleUrl === s.url}
                    onClick={() => applySample(s.url)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
                      personSampleUrl === s.url
                        ? "bg-ink text-white ring-ink"
                        : "bg-white text-ink ring-ink/20 hover:ring-ink"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Card 2 — garment photo (optional); preselected mode shows the
                preselected garment summary instead of the upload button. */}
            {look ? null : (
              <section className="rounded-3xl border border-ink/10 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">2</span>
                  <h3 className="text-sm font-semibold text-ink">Garment photo</h3>
                  <span className="rounded-md border border-ink/20 px-2 py-0.5 text-xs font-semibold text-ink/65">Optional</span>
                </div>
                {preselected ? (
                  <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/10">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl">
                      <SafeImage src={preselected.image} alt={preselected.name} fill sizes="64px" className="object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{preselected.name}</p>
                      <p className="text-sm text-ink/65">
                        {formatPrice(preselected.price)} · {preselected.fit}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <UploadButton
                      id={`${idPrefix}own-garment`}
                      className="scroll-mt-28"
                      label="Upload a garment photo"
                      sublabel="A garment you already own — JPEG or PNG, max 4 MB"
                      preview={null}
                      onClick={() => garmentInputRef.current?.click()}
                    />
                    <input
                      ref={garmentInputRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => {
                        onGarmentFile(e.target.files?.[0]);
                        e.currentTarget.value = "";
                      }}
                    />
                    {garmentPreview && (
                      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/10">
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl">
                          <SafeImage src={garmentPreview} alt="Your garment" fill sizes="64px" className="object-cover" />
                        </div>
                        <p className="text-sm font-medium text-ink">Your uploaded garment</p>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
          </div>

          {look ? (
            <div className="mt-3 space-y-2">
              <p className="text-xs leading-relaxed text-ink/65">
                Trying the look &ldquo;{look.name}&rdquo; — one piece at a time. Your photo stays
                put between pieces, and each piece is one try-on (one credit in live mode).
              </p>
              {look.products.map((p, i) => {
                const done = lookResults.some((r) => r.product.id === p.id);
                const current = i === lookIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => jumpToPiece(i)}
                    aria-current={current}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ring-2 transition ${
                      current ? "bg-accent/5 ring-accent" : "bg-cream ring-ink/10 hover:ring-ink/30"
                    }`}
                  >
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10">
                      <SafeImage src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />
                    </div>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {i + 1}. {p.name}
                      </span>
                      <span className="block text-xs text-ink/65">
                        {formatPrice(p.price)} · {p.fit}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        done
                          ? "bg-emerald-700 text-white"
                          : current
                            ? "bg-accent text-white"
                            : "bg-ink/10 text-ink/65"
                      }`}
                    >
                      {done ? "✓ Tried" : current ? "Trying now" : "Tap to try"}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : !preselected ? (
            <>
              <p className="mt-3 text-sm font-semibold text-ink">Or pick from the catalogue</p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {PRODUCTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={garment?.id === p.id}
                    aria-label={`Select ${p.name}, ${formatPrice(p.price)}`}
                    onClick={() => {
                      setGarment(p);
                      setSizeChoice(null);
                      setGarmentFile(null);
                      setGarmentPreview(null);
                      setResult(null);
                      setHistorySaveStatus("idle");
                      setError(null);
                    }}
                    className={`group overflow-hidden rounded-2xl text-left ring-2 transition ${
                      garment?.id === p.id ? "ring-accent" : "ring-transparent hover:ring-ink/30"
                    }`}
                    title={p.name}
                  >
                    <div className="relative aspect-[3/4] w-full">
                      <SafeImage
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="25vw"
                        className="object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <div className="bg-white px-2 py-1.5">
                      <p className="truncate text-[11px] font-medium text-ink">{p.name}</p>
                      <p className="text-[11px] text-ink/65">{formatPrice(p.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {/* Step 3 — consent + run */}
          <section>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-cream p-4 text-sm text-ink ring-1 ring-ink/10">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#c2410c]"
              />
              <span>
                I confirm the person in this photo is an adult who agreed to this virtual try-on, and I
                have the right to use both images. Photos are processed by Clothsy AI and deleted
                automatically.
              </span>
            </label>
            {error && phase !== "timeout" && (
              <p aria-live="polite" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={runTryOn}
              disabled={busy}
              className="mt-4 w-full rounded-full bg-ink px-6 py-4 text-base font-semibold text-white transition hover:bg-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {phase === "working"
                ? "Trying it on…"
                : phase === "pending"
                  ? "Generating your try-on…"
                  : phase === "timeout"
                    ? "Waiting for your last try-on…"
                    : `Try on ${garmentName}`}
            </button>
            {(result || phase !== "idle") && (
              <button
                type="button"
                onClick={resetAll}
                className="mt-2 w-full rounded-full px-6 py-2 text-sm font-medium text-ink/70 hover:text-ink"
              >
                Start over
              </button>
            )}
          </section>
        </div>

        {/* Right: result */}
        <div ref={resultColRef} className="flex scroll-mt-20 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 ref={resultHeadingRef} tabIndex={-1} className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">3</span>
              Your try-on
            </h3>
            {historyCount > 0 && (
              <Link
                href="/my-tryons"
                className="inline-flex min-h-[44px] items-center rounded-full bg-cream px-3.5 text-xs font-semibold text-ink ring-1 ring-ink/15 transition hover:ring-accent hover:text-accent"
              >
                My Try-Ons ({historyCount}) →
              </Link>
            )}
          </div>
          <div
            aria-live="polite"
            className="mt-3 flex flex-1 flex-col overflow-hidden rounded-3xl bg-cream ring-1 ring-ink/10"
          >
            {phase === "working" && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/15 border-t-accent" />
                <p className="text-sm font-medium text-ink">{PROGRESS_STEPS[step]}</p>
                <p className="max-w-xs text-xs text-ink/65">
                  Real AI try-ons usually take under 30 seconds. Please keep this tab open.
                </p>
                {mode === "live" && (
                  <p className="text-xs tabular-nums text-ink/65">{formatElapsed(elapsedSec)} elapsed</p>
                )}
              </div>
            )}
            {phase === "pending" && pendingId && (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/15 border-t-accent" />
                <ol className="w-full max-w-xs space-y-2 text-left text-sm">
                  {LIVE_STEPS.map((label, i) => {
                    const state = i < 2 ? "done" : i === 2 ? "active" : "todo";
                    return (
                      <li key={label} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            state === "done"
                              ? "bg-emerald-700 text-white"
                              : state === "active"
                                ? "bg-accent text-white"
                                : "bg-ink/10 text-ink/65"
                          }`}
                        >
                          {state === "done" ? "✓" : i + 1}
                        </span>
                        <span className={state === "todo" ? "text-ink/65" : "font-medium text-ink"}>
                          {label}
                          {state === "active" && (
                            <span className="block text-xs font-normal text-ink/65">
                              {PROGRESS_STEPS[1 + (Math.floor(elapsedSec / 6) % 3)]}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="text-xs tabular-nums text-ink/65">{formatElapsed(elapsedSec)} elapsed</p>
                <p className="max-w-xs text-xs text-ink/65">
                  Real AI try-ons usually take under a minute. We check for your result every few
                  seconds — please keep this tab open.
                </p>
                {pollNote && <p className="text-xs text-ink/65">{pollNote}</p>}
              </div>
            )}
            {phase === "timeout" && pendingId && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="text-sm font-semibold text-ink">We stopped checking automatically.</p>
                <p className="max-w-xs text-xs text-ink/65">
                  {error
                    ? "We couldn't confirm the status of your try-on."
                    : `Your try-on hasn't finished after ${formatElapsed(elapsedSec)}.`}{" "}
                  It was accepted and may still finish — please don&apos;t submit it again (that would
                  spend another credit). Use the button below to check on it.
                </p>
                <p className="text-xs text-ink/65">
                  Try-on id: <code className="rounded bg-ink/5 px-1 select-all">{pendingId}</code>
                </p>
                {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
                {pollNote && <p className="text-xs text-ink/65">{pollNote}</p>}
                <button
                  type="button"
                  onClick={checkPendingStatus}
                  disabled={checking}
                  className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-accent disabled:opacity-60"
                >
                  {checking ? "Checking…" : "Check status"}
                </button>
              </div>
            )}
            {phase !== "working" && phase !== "pending" && phase !== "timeout" && result?.resultUrl && (
              <>
                {/* Mock: simulated composite (or side-by-side fallback) with a before/after toggle */}
                {result.mode === "mock" ? (
                  <div>
                    {simulatedUrl ? (
                      <>
                        <BeforeAfter
                          beforeSrc={result.resultUrl}
                          afterSrc={simulatedUrl}
                          beforeLabel="Your photo"
                          afterLabel="Simulated preview"
                          beforeAlt="Your original photo"
                          afterAlt={`Simulated preview of you wearing ${result.title ?? "the garment"} (not a real AI try-on)`}
                          badge={{ text: "SIMULATED PREVIEW — NOT AI", className: "bg-amber-400 text-amber-950" }}
                        />
                        <p className="px-4 pt-3 text-xs leading-relaxed text-amber-900">
                          Drag the handle to compare — left is your photo, right is the simulated
                          preview. Illustration only: the garment photo is placed over your photo to
                          show the idea. The real AI try-on (with the Clothsy key) blends the
                          garment onto you properly.
                        </p>
                      </>
                    ) : simulatedFailed ? (
                      <div className="grid grid-cols-2 gap-2 p-3">
                        <figure>
                          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl ring-1 ring-ink/10">
                            <SafeImage
                              src={result.resultUrl}
                              alt="Your original photo"
                              fill
                              sizes="(max-width: 1024px) 50vw, 25vw"
                              className="object-cover"
                            />
                          </div>
                          <figcaption className="mt-1 text-center text-xs font-medium text-ink/65">Before — your photo</figcaption>
                        </figure>
                        <figure>
                          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl ring-1 ring-ink/10">
                            {(garment?.image ?? garmentPreview ?? result.garmentImageUrl) ? (
                              <SafeImage
                                src={(garment?.image ?? garmentPreview ?? result.garmentImageUrl)!}
                                alt={result.title ?? "The garment"}
                                fill
                                sizes="(max-width: 1024px) 50vw, 25vw"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center p-3 text-center text-xs text-ink/65">
                                {result.title ?? "Garment"}
                              </div>
                            )}
                          </div>
                          <figcaption className="mt-1 text-center text-xs font-medium text-ink/65">The garment →</figcaption>
                        </figure>
                        <p className="col-span-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                          SIMULATED PREVIEW — NOT AI. The composite preview could not be built in this
                          browser, so here are the two photos side by side instead.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-ink/15 border-t-accent" />
                        <p className="text-sm text-ink/65">Building your simulated preview…</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <BeforeAfter
                      beforeSrc={personPreview ?? result.resultUrl}
                      afterSrc={result.resultUrl}
                      beforeLabel="Your photo"
                      afterLabel="AI try-on"
                      beforeAlt="Your original photo"
                      afterAlt={`You wearing ${result.title ?? "the garment"}`}
                      badge={{ text: "AI-GENERATED TRY-ON", className: "bg-emerald-700 text-white" }}
                    />
                    <p className="px-4 pt-3 text-xs leading-relaxed text-ink/65">
                      Drag the handle to compare your photo with the AI try-on.
                    </p>
                  </div>
                )}
                <div className="border-t border-ink/10 bg-white p-4">
                  <p className="text-sm font-semibold text-ink">{result.title}</p>
                  <p className="mt-0.5 text-xs text-ink/65">{result.message}</p>
                  <ProductSource
                    source={resolveProductSource(garment?.id ?? null, result.title)}
                    className="mt-1.5"
                  />
                  <p className="mt-1 text-xs font-medium text-ink/65">
                    {visualizationDisclaimer(result.mode === "mock" ? "mock" : "live")}
                  </p>
                  <div
                    role="status"
                    aria-live="polite"
                    className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 text-xs ring-1 ${
                      historySaveStatus === "failed"
                        ? "bg-amber-50 text-amber-950 ring-amber-200"
                        : historySaveStatus === "saved"
                          ? "bg-emerald-50/70 text-emerald-950 ring-emerald-200/80"
                          : "bg-cream text-ink/70 ring-ink/10"
                    }`}
                  >
                    <span>
                      {historySaveStatus === "saved"
                        ? "Saved to My Try-Ons on this device (history & local result thumbnail)."
                        : historySaveStatus === "failed"
                          ? "Could not save to My Try-Ons on this device (visible for this session only)."
                          : "Saving to My Try-Ons on this device…"}
                    </span>
                    <Link
                      href="/my-tryons"
                      className="font-semibold text-accent underline-offset-2 hover:underline"
                    >
                      View &amp; compare{historyCount > 0 ? ` (${historyCount})` : ""} →
                    </Link>
                  </div>
                  {storageNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-xs text-amber-950 ring-1 ring-amber-200"
                    >
                      <p className="min-w-0 flex-1">{storageNotice}</p>
                      <button
                        type="button"
                        onClick={dismissStorageNotice}
                        className="inline-flex min-h-[44px] items-center rounded-full px-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                  <div aria-live="polite" className="mt-2 min-h-[1rem]">
                    {shareNote && (
                      <p className="text-xs font-semibold text-accent">{shareNote}</p>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(result.mode !== "mock" || Boolean(simulatedUrl)) && (
                      <a
                        href={result.mode === "mock" ? simulatedUrl! : result.resultUrl}
                        download={result.mode === "mock" ? "simulated-try-on.jpg" : "ai-try-on.jpg"}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
                      >
                        Download image
                      </a>
                    )}
                    {(result.mode !== "mock" || Boolean(simulatedUrl)) && (
                      <button
                        type="button"
                        onClick={() => setCompareOpen(true)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink active:scale-[0.98]"
                      >
                        Enlarge &amp; compare
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void shareResult()}
                      aria-label={
                        result.mode === "mock"
                          ? "Share simulated preview link (original photo is never shared)"
                          : "Share AI try-on result link (original photo is never shared)"
                      }
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink active:scale-[0.98]"
                    >
                      {result.mode === "mock" ? "Share simulated link" : "Share result link"}
                    </button>
                    {garment && (
                      <>
                        <Link
                          href={`/product/${encodeURIComponent(garment.id)}`}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-xs font-semibold text-ink ring-1 ring-ink/20 hover:ring-ink"
                        >
                          View product →
                        </Link>
                        <div className="flex w-full flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs font-medium text-ink/65">Size</span>
                          <SizePills
                            small
                            sizes={garment.sizes}
                            value={activeSize}
                            onChange={(s) => setSizeChoice({ id: garment.id, size: s })}
                            ariaLabel={`Choose a size for ${garment.name}`}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => addItem(garment, activeSize)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-4 text-xs font-semibold text-white hover:bg-ink"
                        >
                          Add to cart — Size {activeSize} · {formatPrice(garment.price)}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {/* Look mode: progress strip + next piece / shop the whole look */}
                {look && (
                  <div className="border-t border-ink/10 bg-cream p-4">
                    <p className="text-sm font-semibold text-ink">
                      Your look so far — {lookTried.length}/{look.products.length} pieces tried
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {lookTried.map((t) => (
                        <div key={t.product.id} className="w-16 text-center">
                          <div className="relative aspect-[3/4] w-16 overflow-hidden rounded-xl ring-1 ring-ink/10">
                            <SafeImage
                              src={t.simulatedUrl ?? t.result.resultUrl ?? t.product.image}
                              alt={`You wearing ${t.product.name}`}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                          <p className="mt-1 line-clamp-2 text-[10px] font-medium leading-tight text-ink/65">
                            {t.product.name}
                          </p>
                        </div>
                      ))}
                    </div>
                    {nextUntriedIndex !== -1 ? (
                      <button
                        type="button"
                        onClick={() => jumpToPiece(nextUntriedIndex)}
                        className="mt-4 w-full rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.99]"
                      >
                        Next piece: {look.products[nextUntriedIndex].name} →
                      </button>
                    ) : (
                      <div className="mt-4 rounded-2xl bg-white p-4 text-center ring-1 ring-ink/10">
                        <p className="text-sm font-semibold text-ink">
                          Look complete ✓ — you tried every piece of &ldquo;{look.name}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => addLook(look.products.map((p) => p.id))}
                          className="mt-3 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink"
                        >
                          Shop the whole look — $
                          {look.products.reduce((s, p) => s + p.price, 0)}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
            {phase !== "working" && phase !== "pending" && phase !== "timeout" && !result && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink/5 text-ink/65 ring-1 ring-ink/10">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 8.5a2.5 2.5 0 1 1 2.5-2.5" />
                    <path d="M12 8.5V10" />
                    <path d="M12 10 4.2 16.8A1.6 1.6 0 0 0 5.4 19.5h13.2a1.6 1.6 0 0 0 1.2-2.7L12 10Z" />
                  </svg>
                </div>
                <div>
                  <p className="font-display text-xl font-semibold text-ink">Your try-on will appear here</p>
                  <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-ink/65">
                    Upload a photo, pick a garment — or upload one of your own — and see yourself
                    wearing it before you buy.
                  </p>
                </div>
                <ol className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-ink/70">
                  <li className="rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10">1 · Your photo</li>
                  <li aria-hidden="true" className="text-ink/65">→</li>
                  <li className="rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10">2 · A garment</li>
                  <li aria-hidden="true" className="text-ink/65">→</li>
                  <li className="rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10">3 · See it on you</li>
                </ol>
              </div>
            )}
          </div>
          {!result?.resultUrl && storageNotice && (
            <div
              role="status"
              aria-live="polite"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 ring-1 ring-amber-200"
            >
              <p className="min-w-0 flex-1">{storageNotice}</p>
              <button
                type="button"
                onClick={dismissStorageNotice}
                className="inline-flex min-h-[44px] items-center rounded-full px-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
              >
                Dismiss
              </button>
            </div>
          )}
          <p className="mt-3 text-xs leading-relaxed text-ink/65">
            Powered by the Clothsy AI try-on API. Live try-on images are AI-generated and labelled as
            such; demo-mode previews are simulated illustrations, labelled SIMULATED — NOT AI. Only use
            photos of adults who have given consent.
          </p>
        </div>
      </div>

      {/* Enlarged Before / After comparison modal (Original photo vs Try-on result) */}
      {compareMounted && result?.resultUrl && (result.mode !== "mock" || Boolean(simulatedUrl)) && (
        <TryOnCompareModal
          open={compareOpen}
          onClose={() => setCompareOpen(false)}
          heading="Enlarged comparison"
          description="Compare your original photo with the try-on result side by side or with the slider."
          left={{
            label: "Your photo",
            title: "Original photo",
            subtitle: "Stays in this browser session only",
            imageSrc: personPreview ?? result.resultUrl,
            imageAlt: "Your original photo",
            badge: null,
          }}
          right={{
            label: result.mode === "mock" ? "Simulated preview" : "AI try-on",
            title: garment?.name ?? result.title ?? "Garment",
            subtitle:
              result.mode === "mock"
                ? "Demo illustration — not a real AI try-on"
                : "AI-generated via Clothsy · link valid up to 24h (may expire sooner)",
            imageSrc: result.mode === "mock" ? simulatedUrl : result.resultUrl,
            imageAlt:
              result.mode === "mock"
                ? `Simulated preview of you wearing ${result.title ?? "the garment"} (not AI)`
                : `AI-generated try-on of you wearing ${result.title ?? "the garment"}`,
            badge:
              result.mode === "mock"
                ? { text: "SIMULATED PREVIEW — NOT AI", className: "bg-amber-400 text-amber-950" }
                : { text: "AI-GENERATED TRY-ON", className: "bg-emerald-700 text-white" },
            productHref: garment ? `/product/${encodeURIComponent(garment.id)}` : null,
            source: resolveProductSource(garment?.id ?? null, result.title),
          }}
          defaultView="side-by-side"
          disclaimer={visualizationDisclaimer(result.mode === "mock" ? "mock" : "live")}
        />
      )}
    </div>
  );
}
