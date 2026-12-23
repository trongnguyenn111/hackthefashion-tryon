"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useLanguage } from "@/lib/i18n";

/**
 * Light/dark theme toggle (TryOn r12).
 *
 * The initial theme is applied before first paint by the inline script in
 * app/layout.tsx: a saved choice in localStorage ("vt-theme") wins,
 * otherwise the operating system's prefers-color-scheme decides. This
 * component only reflects and flips the `dark` class on <html>; the actual
 * palette lives in app/globals.css (token flip + surface overrides), so no
 * component needs dark: variants.
 */
export const THEME_STORAGE_KEY = "vt-theme";

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content = dark ? "#171412" : "#faf7f2";
    });
}

function savedChoice(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The `dark` class on <html> is the external store. Subscribing via
 * MutationObserver keeps the button honest if anything else flips it, and
 * the media listener follows OS scheme changes only while the user has
 * not made an explicit choice.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = (event: MediaQueryListEvent) => {
    const saved = savedChoice();
    if (saved === "light" || saved === "dark") return;
    applyTheme(event.matches);
  };
  media.addEventListener("change", onMedia);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onMedia);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  // The server cannot know the saved/system theme; React re-reads the real
  // snapshot right after hydration.
  return false;
}

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { t } = useLanguage();

  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Private-mode storage failure: the theme still applies for this visit.
    }
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label={t(isDark ? "nav.themeToLight" : "nav.themeToDark")}
      title={t(isDark ? "nav.themeToLight" : "nav.themeToDark")}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-ink ring-1 ring-ink/20 transition hover:bg-ink/5 hover:ring-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {isDark ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
