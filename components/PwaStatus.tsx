"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Registers the offline-shell service worker (production only) and shows
 * honest status UI:
 *  - offline banner: cached catalogue shell only, AI try-on needs network;
 *  - install button, only when the browser actually offers installation
 *    (beforeinstallprompt) — never faked on browsers that don't.
 * The worker itself (public/sw.js) never caches /api/*, cross-origin
 * images, or the image optimizer, so user photos/results stay uncached.
 */
export default function PwaStatus() {
  const [offline, setOffline] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(false);

  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Registration failure (unsupported/private mode): the site still
        // works online; there is simply no offline shell. Nothing to show.
      });
    }

    const syncOnline = () => setOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  }

  if (offline) {
    return (
      <div
        role="status"
        className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lg sm:inset-x-6"
      >
        <p className="font-semibold">You&apos;re offline.</p>
        <p className="mt-0.5 text-white/80">
          Pages you visited can reopen from the cached catalogue shell
          (product photos may be missing). AI try-on needs an internet
          connection — your photos are never cached.
        </p>
      </div>
    );
  }

  if (installEvent && !installDismissed) {
    return (
      <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lg sm:inset-x-6">
        <p className="min-w-0 flex-1">
          <span className="font-semibold">Install Velvet &amp; Thread</span>{" "}
          <span className="text-white/80">
            for an offline catalogue shell. AI try-on still needs internet.
          </span>
        </p>
        <button
          type="button"
          onClick={install}
          className="shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          Install
        </button>
        <button
          type="button"
          aria-label="Dismiss install prompt"
          onClick={() => setInstallDismissed(true)}
          className="shrink-0 rounded-full px-2 py-2 text-white/70 transition hover:text-white"
        >
          ✕
        </button>
      </div>
    );
  }

  return null;
}
