"use client";

import { useEffect, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";
import { PRODUCTS, SAMPLE_PEOPLE, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";

// Try-on lifecycle in the UI:
//   working  → POST /api/tryon in flight (mock: whole simulated run; live:
//              upload + create the async try-on, answered with 202 + tryOnId)
//   pending  → live only: auto-polling GET /api/tryon?id=… every 3 s
//   timeout  → live only: auto-polling gave up (or a check failed hard);
//              shows the try-on id + a manual "Check status" button
//   done / error → final states
type Phase = "idle" | "working" | "pending" | "timeout" | "done" | "error";

const PROGRESS_STEPS = [
  "Uploading your photo securely…",
  "Placing the garment on you…",
  "Adjusting the fit and drape…",
  "Rendering the final look…",
];

/** Live try-on checklist shown while polling. */
const LIVE_STEPS = ["Photo uploaded", "Try-on accepted by Clothsy", "AI is generating your look", "Result ready"];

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
    message: outcome.message ?? "AI-generated try-on image. Result link works for 24 hours.",
  };
}

function formatElapsed(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image(); // window.Image — the next/image import shadows the global
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load image: ${src.slice(0, 80)}`));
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
  // Label baked into the image so a screenshot can never be mistaken for AI.
  ctx.fillStyle = "rgba(251,191,36,0.95)";
  ctx.fillRect(0, 0, width, barH);
  ctx.fillStyle = "#451a03";
  ctx.font = `bold ${Math.round(barH * 0.52)}px sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText("SIMULATED PREVIEW — NOT AI", 12, barH / 2 + 1, Math.max(60, width - 24));
  return canvas.toDataURL("image/jpeg", 0.9);
}

export default function TryOnStudio({ preselected }: { preselected?: Product }) {
  const [personFile, setPersonFile] = useState<File | null>(null);
  const [personPreview, setPersonPreview] = useState<string | null>(null);
  const [personSampleUrl, setPersonSampleUrl] = useState<string | null>(null);
  const [garment, setGarment] = useState<Product | null>(preselected ?? null);
  const [garmentFile, setGarmentFile] = useState<File | null>(null);
  const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<TryOnResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "mock" | null>(null);
  const [simulatedUrl, setSimulatedUrl] = useState<string | null>(null);
  const [simulatedFailed, setSimulatedFailed] = useState(false);
  const [simView, setSimView] = useState<"simulated" | "original">("simulated");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pollNote, setPollNote] = useState<string | null>(null);
  const { addItem } = useCart();
  const personInputRef = useRef<HTMLInputElement>(null);
  const garmentInputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef(0); // when the shopper clicked "Try on"
  const pollStartedRef = useRef(0); // when auto-polling began (202 received)
  const pendingTitleRef = useRef("Garment");

  useEffect(() => {
    fetch("/api/tryon")
      .then((r) => r.json())
      .then((d: { mode: "live" | "mock" }) => setMode(d.mode))
      .catch(() => setMode("mock"));
  }, []);

  useEffect(() => {
    if (phase !== "working") return;
    const t = setInterval(() => setStep((s) => (s + 1) % PROGRESS_STEPS.length), 3500);
    return () => clearInterval(t);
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
          setPendingId(null);
          setPollNote(null);
          setPhase("done");
          return;
        case "failed":
          setPendingId(null);
          setPollNote(null);
          setError(outcome.message);
          setPhase("error");
          return;
        case "fatal":
          setPollNote(null);
          setError(outcome.message);
          setPhase("timeout");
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
  }, [phase, pendingId]);

  // Mock mode: composite a SIMULATED preview (person + garment overlay)
  // once the server returns the person's photo. Never for live results.
  // The sync resets below are intentional: when a new result arrives the old
  // composite must clear before the async canvas build for the new one.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (result?.mode !== "mock" || !result.resultUrl) return;
    const garmentSrc = garment?.image ?? garmentPreview ?? result.garmentImageUrl ?? null;
    if (!garmentSrc) {
      setSimulatedFailed(true);
      return;
    }
    let cancelled = false;
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setSimView("simulated");
    buildSimulatedPreview(result.resultUrl, garmentSrc, garment?.category)
      .then((url) => {
        if (!cancelled && url) setSimulatedUrl(url);
        else if (!cancelled) setSimulatedFailed(true);
      })
      .catch(() => {
        if (!cancelled) setSimulatedFailed(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.resultUrl, result?.mode]);
  /* eslint-enable react-hooks/set-state-in-effect */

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
    setPersonSampleUrl(null);
    const reader = new FileReader();
    reader.onload = () => setPersonPreview(reader.result as string);
    reader.readAsDataURL(file);
    setResult(null);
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
    const reader = new FileReader();
    reader.onload = () => setGarmentPreview(reader.result as string);
    reader.readAsDataURL(file);
    setResult(null);
    setError(null);
  }

  function applySample(url: string) {
    setPersonFile(null);
    setPersonPreview(url);
    setPersonSampleUrl(url);
    setResult(null);
    setError(null);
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
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setPhase("working");
    setStep(0);
    setError(null);
    setPollNote(null);
    setResult(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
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
        form.append("title", garmentFile.name.replace(/\.[^.]+$/, "") || "Custom garment");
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
          garment?.name ?? (garmentFile ? garmentFile.name.replace(/\.[^.]+$/, "") || "Custom garment" : "Garment");
        pendingTitleRef.current = data.title ?? fallbackTitle;
        pollStartedRef.current = Date.now();
        setPendingId(data.tryOnId);
        setPhase("pending");
        return;
      }
      if (!res.ok || !data.ok || !data.resultUrl) {
        throw new Error(data.error ?? "The try-on failed. Please try again.");
      }
      setResult(data);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The try-on failed. Please try again.");
      setPhase("error");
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
          setPendingId(null);
          setPhase("done");
          break;
        case "failed":
          setPendingId(null);
          setError(outcome.message);
          setPhase("error");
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

  function resetAll() {
    setPersonFile(null);
    setPersonPreview(null);
    setPersonSampleUrl(null);
    setGarment(preselected ?? null);
    setGarmentFile(null);
    setGarmentPreview(null);
    setResult(null);
    setError(null);
    setSimulatedUrl(null);
    setSimulatedFailed(false);
    setPendingId(null);
    setPollNote(null);
    setElapsedSec(0);
    setPhase("idle");
    if (personInputRef.current) personInputRef.current.value = "";
    if (garmentInputRef.current) garmentInputRef.current.value = "";
  }

  const garmentName = garment?.name ?? (garmentFile ? garmentFile.name : "—");
  // While a live try-on is in flight (or awaiting a manual status check),
  // block re-submits: a second POST would spend another credit.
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

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        {/* Left: inputs */}
        <div className="space-y-7">
          {/* Step 1 — person photo */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">1</span>
              Your photo
            </h3>
            <p className="mt-1 text-sm text-ink/60">
              One adult, full-length, facing the camera, good light. Your photo is sent to the try-on
              service only — never stored on this site.
            </p>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                onClick={() => personInputRef.current?.click()}
                className="flex-1 rounded-2xl border-2 border-dashed border-ink/25 px-4 py-5 text-sm font-medium text-ink transition hover:border-accent hover:bg-accent/5"
              >
                {personPreview ? "Change photo" : "Upload your photo"}
                <span className="mt-1 block text-xs font-normal text-ink/50">JPEG or PNG, up to 4 MB</span>
              </button>
              {personPreview && (
                <div className="relative h-[104px] w-[84px] shrink-0 overflow-hidden rounded-2xl ring-1 ring-ink/10">
                  <SafeImage src={personPreview} alt="Your photo" fill sizes="84px" className="object-cover" />
                </div>
              )}
            </div>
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
              <span className="self-center text-xs text-ink/50">No photo handy? Try a sample:</span>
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

          {/* Step 2 — garment */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">2</span>
              The garment
            </h3>
            {!preselected && (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {PRODUCTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={garment?.id === p.id}
                      aria-label={`Select ${p.name}, $${p.price}`}
                      onClick={() => {
                        setGarment(p);
                        setGarmentFile(null);
                        setGarmentPreview(null);
                        setResult(null);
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
                        <p className="text-[11px] text-ink/55">${p.price}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => garmentInputRef.current?.click()}
                  className="mt-2 text-sm font-medium text-accent underline-offset-2 hover:underline"
                >
                  …or upload a garment photo of your own
                </button>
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
              </>
            )}
            {preselected && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/10">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl">
                  <SafeImage src={preselected.image} alt={preselected.name} fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{preselected.name}</p>
                  <p className="text-sm text-ink/60">
                    ${preselected.price} · {preselected.fit}
                  </p>
                </div>
              </div>
            )}
            {garmentPreview && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/10">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl">
                  <SafeImage src={garmentPreview} alt="Your garment" fill sizes="64px" className="object-cover" />
                </div>
                <p className="text-sm font-medium text-ink">Your uploaded garment</p>
              </div>
            )}
          </section>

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
              className="mt-4 w-full rounded-full bg-ink px-6 py-4 text-base font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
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
        <div className="flex flex-col">
          <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">3</span>
            Your try-on
          </h3>
          <div
            aria-live="polite"
            className="mt-3 flex flex-1 flex-col overflow-hidden rounded-3xl bg-cream ring-1 ring-ink/10"
          >
            {phase === "working" && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/15 border-t-accent" />
                <p className="text-sm font-medium text-ink">{PROGRESS_STEPS[step]}</p>
                <p className="max-w-xs text-xs text-ink/50">
                  Real AI try-ons usually take under 30 seconds. Please keep this tab open.
                </p>
                {mode === "live" && (
                  <p className="text-xs tabular-nums text-ink/50">{formatElapsed(elapsedSec)} elapsed</p>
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
                              ? "bg-emerald-500 text-white"
                              : state === "active"
                                ? "bg-accent text-white"
                                : "bg-ink/10 text-ink/40"
                          }`}
                        >
                          {state === "done" ? "✓" : i + 1}
                        </span>
                        <span className={state === "todo" ? "text-ink/40" : "font-medium text-ink"}>
                          {label}
                          {state === "active" && (
                            <span className="block text-xs font-normal text-ink/60">
                              {PROGRESS_STEPS[1 + (Math.floor(elapsedSec / 6) % 3)]}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="text-xs tabular-nums text-ink/60">{formatElapsed(elapsedSec)} elapsed</p>
                <p className="max-w-xs text-xs text-ink/50">
                  Real AI try-ons usually take under a minute. We check for your result every few
                  seconds — please keep this tab open.
                </p>
                {pollNote && <p className="text-xs text-ink/60">{pollNote}</p>}
              </div>
            )}
            {phase === "timeout" && pendingId && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="text-sm font-semibold text-ink">We stopped checking automatically.</p>
                <p className="max-w-xs text-xs text-ink/60">
                  {error
                    ? "We couldn't confirm the status of your try-on."
                    : `Your try-on hasn't finished after ${formatElapsed(elapsedSec)}.`}{" "}
                  It was accepted and may still finish — please don&apos;t submit it again (that would
                  spend another credit). Use the button below to check on it.
                </p>
                <p className="text-xs text-ink/60">
                  Try-on id: <code className="rounded bg-ink/5 px-1 select-all">{pendingId}</code>
                </p>
                {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
                {pollNote && <p className="text-xs text-ink/60">{pollNote}</p>}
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
                        <div className="flex gap-2 p-3">
                          <button
                            type="button"
                            onClick={() => setSimView("simulated")}
                            aria-pressed={simView === "simulated"}
                            className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold ${simView === "simulated" ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/20"}`}
                          >
                            Simulated preview
                          </button>
                          <button
                            type="button"
                            onClick={() => setSimView("original")}
                            aria-pressed={simView === "original"}
                            className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold ${simView === "original" ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/20"}`}
                          >
                            Original photo
                          </button>
                        </div>
                        <div className="relative aspect-[3/4] w-full">
                          <SafeImage
                            src={simView === "simulated" ? simulatedUrl : result.resultUrl}
                            alt={simView === "simulated" ? `Simulated preview of you wearing ${result.title ?? "the garment"} (not a real AI try-on)` : "Your original photo"}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-contain bg-cream"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950">
                            SIMULATED PREVIEW — NOT AI
                          </span>
                        </div>
                        <p className="px-4 pt-3 text-xs leading-relaxed text-amber-900">
                          Illustration only: the garment photo is placed over your photo to show the idea.
                          The real AI try-on (with the Clothsy key) blends the garment onto you properly.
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
                          <figcaption className="mt-1 text-center text-xs font-medium text-ink/60">Before — your photo</figcaption>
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
                              <div className="flex h-full items-center justify-center p-3 text-center text-xs text-ink/50">
                                {result.title ?? "Garment"}
                              </div>
                            )}
                          </div>
                          <figcaption className="mt-1 text-center text-xs font-medium text-ink/60">The garment →</figcaption>
                        </figure>
                        <p className="col-span-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                          SIMULATED PREVIEW — NOT AI. The composite preview could not be built in this
                          browser, so here are the two photos side by side instead.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-ink/15 border-t-accent" />
                        <p className="text-sm text-ink/60">Building your simulated preview…</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative aspect-[3/4] w-full flex-1">
                    <SafeImage
                      src={result.resultUrl}
                      alt={`You wearing ${result.title ?? "the garment"}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain bg-cream"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
                      AI-GENERATED TRY-ON
                    </span>
                  </div>
                )}
                <div className="border-t border-ink/10 bg-white p-4">
                  <p className="text-sm font-semibold text-ink">{result.title}</p>
                  <p className="mt-0.5 text-xs text-ink/60">{result.message}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={simulatedUrl && result.mode === "mock" && simView === "simulated" ? simulatedUrl : result.resultUrl}
                      download="try-on.jpg"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-accent"
                    >
                      Download image
                    </a>
                    {garment && (
                      <>
                        <a
                          href={`/product/${garment.id}`}
                          className="rounded-full px-4 py-2 text-xs font-semibold text-ink ring-1 ring-ink/20 hover:ring-ink"
                        >
                          View product →
                        </a>
                        <button
                          type="button"
                          onClick={() => addItem(garment)}
                          className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-ink"
                        >
                          Add to cart — ${garment.price}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
            {phase !== "working" && phase !== "pending" && phase !== "timeout" && !result && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ink/30" aria-hidden="true">
                  <rect x="7" y="3" width="10" height="18" rx="5" />
                  <path d="M12 3v18" />
                  <path d="M9 21h6" />
                </svg>
                <p className="max-w-xs text-sm text-ink/60">
                  Your try-on will appear here. Upload a photo, pick a garment, and see yourself wearing
                  it before you buy.
                </p>
              </div>
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink/45">
            Powered by the Clothsy AI try-on API. Live try-on images are AI-generated and labelled as
            such; demo-mode previews are simulated illustrations, labelled SIMULATED — NOT AI. Only use
            photos of adults who have given consent.
          </p>
        </div>
      </div>
    </div>
  );
}
