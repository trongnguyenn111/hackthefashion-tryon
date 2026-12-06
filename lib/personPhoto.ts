import { SAMPLE_PEOPLE } from "./products";

// Stable sessionStorage key for the persisted sample-photo choice.
const STORAGE_KEY = "vt-sample-photo-v1";

// Allowed sample-photo URLs — sourced from SAMPLE_PEOPLE in lib/products.ts.
const SAMPLE_PEOPLE_URLS = new Set(
  SAMPLE_PEOPLE.map((s) => s.url),
);

/**
 * Read the stored sample-photo URL from sessionStorage, validating it
 * against the allowed SAMPLE_PEOPLE URLs. Returns null if nothing stored
 * or if the stored value is not a trusted sample URL.
 */
export function getStoredSamplePhoto(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    if (SAMPLE_PEOPLE_URLS.has(stored)) return stored;
    // Stored value is not a trusted sample URL — ignore it.
    return null;
  } catch {
    // sessionStorage may throw on private-mode / cross-origin contexts.
    return null;
  }
}

/**
 * Write a sample-photo URL to sessionStorage. Only URLs from
 * SAMPLE_PEOPLE are accepted; everything else is silently ignored.
 */
export function setStoredSamplePhoto(url: string): void {
  if (typeof window === "undefined") return;
  if (SAMPLE_PEOPLE_URLS.has(url)) {
    try {
      sessionStorage.setItem(STORAGE_KEY, url);
    } catch {
      // sessionStorage may throw; silently ignore.
    }
  }
}

/**
 * Clear the stored sample-photo from sessionStorage (called when the
 * shopper uploads their own photo or hits "Start over").
 */
export function clearStoredSamplePhoto(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // sessionStorage may throw; silently ignore.
  }
}