"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const TRYON_HISTORY_STORAGE_KEY = "vt-tryon-history-v1";
export const MAX_TRYON_HISTORY = 24;
export const LIVE_LINK_TTL_MS = 24 * 60 * 60 * 1000; // Clothsy result URLs expire after up to 24 hours
export const MAX_THUMBNAIL_CHARS = 65_000;
export const MAX_ID_LENGTH = 128;
export const MAX_PRODUCT_ID_LENGTH = 96;
export const MAX_URL_LENGTH = 2048;

const SAFE_ENTRY_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const SAFE_TRYON_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const SAFE_PRODUCT_ID_RE = /^[A-Za-z0-9_-]{1,96}$/;
const SAFE_THUMBNAIL_DATA_URL_RE = /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/;
const CONTROL_OR_SPACE_RE = /[\u0000-\u001F\u007F\s]/;
/** Allow small clock skew across tabs without accepting far-future tampered timestamps. */
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;

export type TryOnMode = "live" | "mock";

/**
 * Simulated outfit board (TryOn r4): two real catalogue pieces (one Tops,
 * one Bottoms) saved together. Only ever valid on a "mock" entry — an outfit
 * board is a side-by-side catalogue composite, never an AI try-on of a person
 * wearing the outfit, so a live entry carrying this ref has it dropped.
 */
export interface TryOnOutfitRef {
  topProductId: string;
  bottomProductId: string;
}

export interface TryOnHistoryItem {
  id: string;
  mode: TryOnMode;
  /** Epoch milliseconds when this try-on was recorded. */
  createdAt: number;
  /** Epoch milliseconds when a live Clothsy result URL expires (clamped to <= createdAt + 24h). Always null for mock mode. */
  expiresAt: number | null;
  /** True only when expiresAt came from an authoritative API timestamp; false/omitted when estimated client-side. */
  expiryExact?: boolean;
  /** Clothsy try-on id in live mode (used for deduplication & reference). */
  tryOnId: string | null;
  /** Catalogue product id, or null for a user-uploaded custom garment. */
  productId: string | null;
  productName: string;
  productBrand: string | null;
  productPrice: number | null;
  productCategory: string | null;
  /** Public https:// garment photo URL only (never a user's uploaded data URL). */
  garmentImageUrl: string | null;
  /** Live Clothsy https:// result URL only; stripped to null once expired (thumbnail is kept). */
  resultUrl: string | null;
  /** Compact local JPEG thumbnail (<=280px wide) of the finished result/simulated composite. */
  thumbnailDataUrl: string | null;
  /** Simulated outfit board pieces (mock mode only); absent/null for single-garment try-ons. */
  outfit?: TryOnOutfitRef | null;
}

export type NewTryOnHistoryEntry = Omit<TryOnHistoryItem, "id"> & { id?: string };

export interface AddEntryResult {
  /** Final entry ID in history (existing ID when deduplicated by tryOnId, or null if invalid). */
  id: string | null;
  /** True ONLY when localStorage.setItem actually succeeded and this entry was persisted. */
  persisted: boolean;
  /** True when the entry matched an existing live tryOnId or entry id and was merged. */
  deduped: boolean;
  /** Any storage quota / availability notice produced by this write. */
  notice: string | null;
}

export interface AttachThumbnailResult {
  persisted: boolean;
  notice: string | null;
}

interface TryOnHistoryContextValue {
  items: TryOnHistoryItem[];
  count: number;
  hydrated: boolean;
  storageNotice: string | null;
  dismissStorageNotice: () => void;
  addEntry: (entry: NewTryOnHistoryEntry) => AddEntryResult;
  attachThumbnail: (idOrTryOnId: string, thumbnailDataUrl: string) => AttachThumbnailResult;
  removeEntry: (id: string) => void;
  clearAll: () => void;
}

const TryOnHistoryContext = createContext<TryOnHistoryContextValue | null>(null);

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tryon-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function isSafeProductId(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_PRODUCT_ID_LENGTH && SAFE_PRODUCT_ID_RE.test(value);
}

function sanitiseEntryId(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_ID_LENGTH) return null;
  return SAFE_ENTRY_ID_RE.test(value) ? value : null;
}

function sanitiseTryOnId(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_ID_LENGTH) return null;
  return SAFE_TRYON_ID_RE.test(value) ? value : null;
}

export function isSafeHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_URL_LENGTH) return false;
  if (CONTROL_OR_SPACE_RE.test(value)) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    if (!parsed.hostname || parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function isSafeThumbnailDataUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_THUMBNAIL_CHARS) {
    return false;
  }
  return SAFE_THUMBNAIL_DATA_URL_RE.test(value);
}

/** Authoritative upper-bounded expiry for a live item (always clamped to <= createdAt + 24h). */
export function getEffectiveExpiresAt(item: Pick<TryOnHistoryItem, "mode" | "createdAt" | "expiresAt">): number | null {
  if (item.mode !== "live") return null;
  const maxExpiresAt = item.createdAt + LIVE_LINK_TTL_MS;
  if (typeof item.expiresAt === "number" && Number.isFinite(item.expiresAt) && item.expiresAt > 0) {
    return Math.min(item.expiresAt, maxExpiresAt);
  }
  return maxExpiresAt;
}

/** Check whether a live try-on result link has passed its clamped 24-hour window. */
export function isLiveResultExpired(item: TryOnHistoryItem, now = Date.now()): boolean {
  if (item.mode !== "live") return false;
  const expiresAt = getEffectiveExpiresAt(item);
  return expiresAt !== null && now >= expiresAt;
}

/** Honest, conservative expiry / availability label for a history entry. */
export function formatExpiryStatus(
  item: TryOnHistoryItem,
  now = Date.now(),
): { expired: boolean; expiringSoon: boolean; label: string } {
  if (item.mode === "mock") {
    return {
      expired: false,
      expiringSoon: false,
      label: item.outfit
        ? item.thumbnailDataUrl
          ? "Simulated outfit board · thumbnail saved on this device"
          : "Simulated outfit board · metadata saved on this device"
        : item.thumbnailDataUrl
          ? "Simulated preview · thumbnail saved on this device"
          : "Simulated run · metadata saved on this device",
    };
  }
  const expiresAt = getEffectiveExpiresAt(item);
  const remainingMs = expiresAt !== null ? expiresAt - now : 0;
  if (remainingMs <= 0) {
    return {
      expired: true,
      expiringSoon: false,
      label: item.thumbnailDataUrl
        ? "Live link expired (24h) · local thumbnail kept"
        : "Live link expired (24h limit)",
    };
  }
  if (!item.resultUrl) {
    return {
      expired: true,
      expiringSoon: false,
      label: item.thumbnailDataUrl
        ? "Live link unavailable · local thumbnail kept"
        : "Live link unavailable",
    };
  }
  const totalMinutes = Math.max(1, Math.floor(remainingMs / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const timeText = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  return {
    expired: false,
    expiringSoon: remainingMs < 2 * 60 * 60 * 1000,
    label: item.expiryExact
      ? `Live link active · expires in ~${timeText}`
      : `Live link · up to ~${timeText} left (link may expire sooner)`,
  };
}

/** Best image source to display for a history item (respecting live 24h expiry). */
export function getDisplayImageSrc(item: TryOnHistoryItem, now = Date.now()): string | null {
  if (item.mode === "live") {
    if (!isLiveResultExpired(item, now) && item.resultUrl) {
      return item.resultUrl;
    }
    return item.thumbnailDataUrl;
  }
  return item.thumbnailDataUrl;
}

/** Image source eligible for download (null if expired live link with no cached thumbnail). */
export function getDownloadableSrc(item: TryOnHistoryItem, now = Date.now()): string | null {
  return getDisplayImageSrc(item, now);
}

/**
 * Create a compact JPEG thumbnail (default max 280px wide) so localStorage stays
 * lean across up to 24 entries. Enforces the exact same MAX_THUMBNAIL_CHARS cap
 * used by isSafeThumbnailDataUrl/sanitiseEntry. Fails softly and returns null on
 * CORS / network / timeout issues so live Clothsy results still save cleanly.
 */
export async function createCompactThumbnail(
  src: string,
  maxWidth = 280,
  quality = 0.62,
): Promise<string | null> {
  if (typeof window === "undefined" || !src) return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      if (!src.startsWith("data:") && !src.startsWith("blob:")) {
        el.crossOrigin = "anonymous";
      }
      const timer = window.setTimeout(() => {
        el.src = "";
        reject(new Error("Thumbnail load timeout"));
      }, 6000);
      el.onload = () => {
        window.clearTimeout(timer);
        resolve(el);
      };
      el.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error("Thumbnail load error"));
      };
      el.src = src;
    });

    const nw = img.naturalWidth || 280;
    const nh = img.naturalHeight || 373;
    const scale = Math.min(1, maxWidth / nw);
    const w = Math.max(1, Math.round(nw * scale));
    const h = Math.max(1, Math.round(nh * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);

    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length > MAX_THUMBNAIL_CHARS) {
      // Retry smaller so no single entry exceeds MAX_THUMBNAIL_CHARS.
      const smallerW = Math.max(1, Math.round(w * 0.75));
      const smallerH = Math.max(1, Math.round(h * 0.75));
      canvas.width = smallerW;
      canvas.height = smallerH;
      ctx.drawImage(img, 0, 0, smallerW, smallerH);
      dataUrl = canvas.toDataURL("image/jpeg", 0.48);
    }
    return isSafeThumbnailDataUrl(dataUrl) ? dataUrl : null;
  } catch {
    return null;
  }
}

export function sanitiseEntry(raw: unknown, now = Date.now()): TryOnHistoryItem | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<TryOnHistoryItem>;
  const id = sanitiseEntryId(r.id);
  if (!id) return null;
  if (r.mode !== "live" && r.mode !== "mock") return null;
  if (typeof r.createdAt !== "number" || !Number.isFinite(r.createdAt) || r.createdAt <= 0) return null;
  if (typeof r.productName !== "string" || r.productName.trim().length === 0) return null;

  const createdAt = Math.min(r.createdAt, now + MAX_FUTURE_SKEW_MS);
  const maxExpiresAt = createdAt + LIVE_LINK_TTL_MS;
  const expiresAt =
    r.mode === "live"
      ? typeof r.expiresAt === "number" && Number.isFinite(r.expiresAt) && r.expiresAt > 0
        ? Math.min(r.expiresAt, maxExpiresAt)
        : maxExpiresAt
      : null;

  const expired = r.mode === "live" && expiresAt !== null && now >= expiresAt;
  // Outfit boards are simulated composites only: keep the ref solely on mock
  // entries with two distinct, well-formed catalogue ids.
  const outfit: TryOnOutfitRef | null =
    r.mode === "mock" &&
    r.outfit &&
    typeof r.outfit === "object" &&
    isSafeProductId(r.outfit.topProductId) &&
    isSafeProductId(r.outfit.bottomProductId) &&
    r.outfit.topProductId !== r.outfit.bottomProductId
      ? { topProductId: r.outfit.topProductId, bottomProductId: r.outfit.bottomProductId }
      : null;
  const productName = r.productName.trim().slice(0, 140);
  const productBrand =
    typeof r.productBrand === "string" && r.productBrand.trim().length > 0
      ? r.productBrand.trim().slice(0, 80)
      : null;
  const productCategory =
    typeof r.productCategory === "string" && r.productCategory.trim().length > 0
      ? r.productCategory.trim().slice(0, 60)
      : null;

  return {
    id,
    mode: r.mode,
    createdAt,
    expiresAt,
    expiryExact: r.mode === "live" ? r.expiryExact === true : undefined,
    tryOnId: sanitiseTryOnId(r.tryOnId),
    productId: isSafeProductId(r.productId) ? r.productId : null,
    productName,
    productBrand,
    productPrice:
      typeof r.productPrice === "number" && Number.isFinite(r.productPrice) && r.productPrice >= 0
        ? r.productPrice
        : null,
    productCategory,
    garmentImageUrl: isSafeHttpsUrl(r.garmentImageUrl) ? r.garmentImageUrl : null,
    // Strip expired live URLs while keeping thumbnailDataUrl intact; never persist non-https URLs.
    resultUrl: r.mode === "live" && !expired && isSafeHttpsUrl(r.resultUrl) ? r.resultUrl : null,
    thumbnailDataUrl: isSafeThumbnailDataUrl(r.thumbnailDataUrl) ? r.thumbnailDataUrl : null,
    outfit,
  };
}

/** Merge a duplicate entry (same tryOnId or id) without losing an existing thumbnail or loosening expiry. */
function mergeDuplicateEntry(
  existing: TryOnHistoryItem,
  incoming: TryOnHistoryItem,
  now = Date.now(),
): TryOnHistoryItem {
  const createdAt = Math.min(existing.createdAt, incoming.createdAt);
  const maxExpiresAt = createdAt + LIVE_LINK_TTL_MS;
  let expiresAt: number | null = null;
  if (existing.mode === "live") {
    const existingExp = getEffectiveExpiresAt(existing) ?? maxExpiresAt;
    const incomingExp = getEffectiveExpiresAt(incoming) ?? maxExpiresAt;
    expiresAt = Math.min(existingExp, incomingExp, maxExpiresAt);
  }
  const expired = existing.mode === "live" && expiresAt !== null && now >= expiresAt;

  return {
    ...existing,
    createdAt,
    expiresAt,
    expiryExact:
      existing.mode === "live"
        ? Boolean(existing.expiryExact && incoming.expiryExact)
        : undefined,
    productId: existing.productId ?? incoming.productId,
    productName: existing.productName || incoming.productName,
    productBrand: existing.productBrand ?? incoming.productBrand,
    productPrice: existing.productPrice ?? incoming.productPrice,
    productCategory: existing.productCategory ?? incoming.productCategory,
    garmentImageUrl: existing.garmentImageUrl ?? incoming.garmentImageUrl,
    resultUrl: existing.mode === "live" && !expired ? (incoming.resultUrl ?? existing.resultUrl) : null,
    thumbnailDataUrl: existing.thumbnailDataUrl ?? incoming.thumbnailDataUrl,
    outfit: existing.mode === "mock" ? (existing.outfit ?? incoming.outfit ?? null) : null,
  };
}

/** Strip dead resultUrl from expired live entries while preserving local thumbnails. */
function pruneExpiredResultUrls(items: TryOnHistoryItem[], now = Date.now()): TryOnHistoryItem[] {
  let modified = false;
  const next = items.map((item) => {
    if (item.mode !== "live") return item;
    const clampedExpiry = getEffectiveExpiresAt(item);
    const expired = clampedExpiry !== null && now >= clampedExpiry;
    const nextResultUrl = expired ? null : item.resultUrl;
    if (clampedExpiry !== item.expiresAt || nextResultUrl !== item.resultUrl) {
      modified = true;
      return {
        ...item,
        expiresAt: clampedExpiry,
        resultUrl: nextResultUrl,
      };
    }
    return item;
  });
  return modified ? next : items;
}

function loadInitial(now = Date.now()): { items: TryOnHistoryItem[]; changed: boolean } {
  if (typeof window === "undefined") return { items: [], changed: false };
  try {
    const raw = localStorage.getItem(TRYON_HISTORY_STORAGE_KEY);
    if (!raw) return { items: [], changed: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [], changed: false };

    const out: TryOnHistoryItem[] = [];
    const byId = new Map<string, number>();
    const byTryOnId = new Map<string, number>();

    for (const item of parsed) {
      const clean = sanitiseEntry(item, now);
      if (!clean) continue;

      const existingIdx =
        byId.get(clean.id) ?? (clean.tryOnId ? byTryOnId.get(clean.tryOnId) : undefined);

      if (existingIdx !== undefined) {
        out[existingIdx] = mergeDuplicateEntry(out[existingIdx], clean, now);
        continue;
      }

      if (out.length >= MAX_TRYON_HISTORY) continue;
      const idx = out.length;
      out.push(clean);
      byId.set(clean.id, idx);
      if (clean.tryOnId) byTryOnId.set(clean.tryOnId, idx);
    }

    out.sort((a, b) => b.createdAt - a.createdAt);
    const changed = JSON.stringify(out) !== raw;
    return { items: out, changed };
  } catch {
    return { items: [], changed: false };
  }
}

/**
 * Persist history to localStorage with graceful quota recovery:
 * 1. Prune expired live resultUrls (keeping local thumbnails) and cap at MAX_TRYON_HISTORY.
 * 2. Try saving all items.
 * 3. On quota error, strip thumbnails from oldest entries first while keeping metadata + active URLs.
 * 4. If still over quota, trim oldest entries until it fits.
 * 5. If storage is unavailable/blocked, return persisted=false and an honest notice without crashing.
 */
function persistItems(items: TryOnHistoryItem[]): {
  savedItems: TryOnHistoryItem[];
  persisted: boolean;
  notice: string | null;
} {
  const capped = pruneExpiredResultUrls(items, Date.now()).slice(0, MAX_TRYON_HISTORY);
  if (typeof window === "undefined") {
    return { savedItems: capped, persisted: false, notice: null };
  }

  try {
    localStorage.setItem(TRYON_HISTORY_STORAGE_KEY, JSON.stringify(capped));
    return { savedItems: capped, persisted: true, notice: null };
  } catch {
    // Tier 1: strip thumbnails from oldest entries first, preserving metadata and links.
    const stripped = capped.map((item) => ({ ...item }));
    for (let i = stripped.length - 1; i >= 0; i--) {
      if (stripped[i].thumbnailDataUrl) {
        stripped[i].thumbnailDataUrl = null;
        try {
          localStorage.setItem(TRYON_HISTORY_STORAGE_KEY, JSON.stringify(stripped));
          return {
            savedItems: stripped,
            persisted: true,
            notice:
              i === 0
                ? "Browser storage is almost full, so local preview thumbnails were omitted to save space (metadata and active links were kept)."
                : "Browser storage is almost full, so older thumbnails were cleared to save space (metadata and active links were kept).",
          };
        } catch {
          // keep stripping older thumbnails
        }
      }
    }

    // Tier 2: trim oldest entries until storage accepts the payload.
    for (let len = stripped.length - 1; len >= 1; len--) {
      const subset = stripped.slice(0, len);
      try {
        localStorage.setItem(TRYON_HISTORY_STORAGE_KEY, JSON.stringify(subset));
        return {
          savedItems: subset,
          persisted: true,
          notice: `Browser storage limit reached — kept your ${len} most recent try-on${len === 1 ? "" : "s"}.`,
        };
      } catch {
        // keep trimming
      }
    }

    // Tier 3: storage blocked or zero quota left.
    return {
      savedItems: capped,
      persisted: false,
      notice:
        "Could not save to browser storage on this device (storage may be full or blocked). New try-ons are visible for this tab session only.",
    };
  }
}

export function TryOnHistoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<TryOnHistoryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const itemsRef = useRef<TryOnHistoryItem[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current) return;
    // Load persisted history once after mount so SSR and initial client render match.
    const { items: loaded, changed } = loadInitial();
    let nextItems = loaded;
    let notice: string | null = null;
    if (changed) {
      const outcome = persistItems(loaded);
      nextItems = outcome.savedItems;
      notice = outcome.notice;
    }
    itemsRef.current = nextItems;
    hydratedRef.current = true;
    setItems(nextItems);
    setHydrated(true);
    if (notice) setStorageNotice(notice);
  }, []);

  // Sync changes made in other tabs of the same browser.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== TRYON_HISTORY_STORAGE_KEY && e.key !== null) return;
      const { items: loaded } = loadInitial();
      itemsRef.current = loaded;
      hydratedRef.current = true;
      setItems(loaded);
      setHydrated(true);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Periodically strip expired live resultUrls (keeping local thumbnails) from state & localStorage.
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      const current = itemsRef.current;
      const pruned = pruneExpiredResultUrls(current, now);
      if (pruned === current) return;
      const outcome = persistItems(pruned);
      itemsRef.current = outcome.savedItems;
      setItems(outcome.savedItems);
      if (outcome.notice) setStorageNotice(outcome.notice);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [hydrated]);

  const addEntry = useCallback((entry: NewTryOnHistoryEntry): AddEntryResult => {
    const now = Date.now();
    const id = entry.id ?? generateId();
    const clean = sanitiseEntry({ ...entry, id }, now);
    if (!clean) {
      return {
        id: null,
        persisted: false,
        deduped: false,
        notice: "Could not save this try-on entry because its metadata was invalid.",
      };
    }

    const base = hydratedRef.current ? itemsRef.current : loadInitial(now).items;
    const existingIdx = clean.tryOnId
      ? base.findIndex((x) => x.tryOnId === clean.tryOnId || x.id === clean.id)
      : base.findIndex((x) => x.id === clean.id);

    let targetId: string;
    let deduped = false;
    let next: TryOnHistoryItem[];

    if (existingIdx >= 0) {
      deduped = true;
      const merged = mergeDuplicateEntry(base[existingIdx], clean, now);
      targetId = merged.id;
      next = base.map((item, idx) => (idx === existingIdx ? merged : item));
    } else {
      targetId = clean.id;
      next = [clean, ...base].slice(0, MAX_TRYON_HISTORY);
    }

    const outcome = persistItems(next);
    itemsRef.current = outcome.savedItems;
    hydratedRef.current = true;
    setItems(outcome.savedItems);
    setHydrated(true);
    setStorageNotice(outcome.notice);

    const entryPersisted =
      outcome.persisted && outcome.savedItems.some((item) => item.id === targetId);
    return {
      id: targetId,
      persisted: entryPersisted,
      deduped,
      notice: outcome.notice,
    };
  }, []);

  const attachThumbnail = useCallback(
    (idOrTryOnId: string, thumbnailDataUrl: string): AttachThumbnailResult => {
      if (!isSafeThumbnailDataUrl(thumbnailDataUrl)) {
        return { persisted: false, notice: null };
      }
      const base = hydratedRef.current ? itemsRef.current : loadInitial().items;
      const idx = base.findIndex(
        (item) =>
          item.id === idOrTryOnId || (item.tryOnId !== null && item.tryOnId === idOrTryOnId),
      );
      if (idx < 0) return { persisted: false, notice: null };
      if (base[idx].thumbnailDataUrl === thumbnailDataUrl) {
        return { persisted: true, notice: null };
      }

      const next = base.map((item, i) => (i === idx ? { ...item, thumbnailDataUrl } : item));
      const outcome = persistItems(next);
      itemsRef.current = outcome.savedItems;
      hydratedRef.current = true;
      setItems(outcome.savedItems);
      setHydrated(true);
      if (outcome.notice) {
        setStorageNotice(outcome.notice);
      }
      return { persisted: outcome.persisted, notice: outcome.notice };
    },
    [],
  );

  const removeEntry = useCallback((id: string) => {
    const base = hydratedRef.current ? itemsRef.current : loadInitial().items;
    const next = base.filter((item) => item.id !== id);
    const outcome = persistItems(next);
    itemsRef.current = outcome.savedItems;
    hydratedRef.current = true;
    setItems(outcome.savedItems);
    setHydrated(true);
    setStorageNotice(outcome.notice);
  }, []);

  const clearAll = useCallback(() => {
    itemsRef.current = [];
    hydratedRef.current = true;
    setItems([]);
    setHydrated(true);
    setStorageNotice(null);
    try {
      localStorage.removeItem(TRYON_HISTORY_STORAGE_KEY);
    } catch {
      // ignore storage errors on clear
    }
  }, []);

  const dismissStorageNotice = useCallback(() => setStorageNotice(null), []);

  const value = useMemo<TryOnHistoryContextValue>(
    () => ({
      items,
      count: items.length,
      hydrated,
      storageNotice,
      dismissStorageNotice,
      addEntry,
      attachThumbnail,
      removeEntry,
      clearAll,
    }),
    [items, hydrated, storageNotice, dismissStorageNotice, addEntry, attachThumbnail, removeEntry, clearAll],
  );

  return <TryOnHistoryContext.Provider value={value}>{children}</TryOnHistoryContext.Provider>;
}

export function useTryOnHistory(): TryOnHistoryContextValue {
  const ctx = useContext(TryOnHistoryContext);
  if (!ctx) throw new Error("useTryOnHistory must be used inside <TryOnHistoryProvider>");
  return ctx;
}
