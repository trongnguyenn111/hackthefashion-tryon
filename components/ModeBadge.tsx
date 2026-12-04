"use client";

import { useEffect, useState } from "react";

/** Small header pill showing whether the app is running live or in demo mode. */
export default function ModeBadge() {
  const [mode, setMode] = useState<"live" | "mock" | null>(null);

  useEffect(() => {
    fetch("/api/tryon")
      .then((r) => r.json())
      .then((d: { mode: "live" | "mock" }) => setMode(d.mode))
      .catch(() => setMode("mock"));
  }, []);

  if (!mode) return null;

  return mode === "live" ? (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
      <span className="sm:hidden">● Live</span>
      <span className="hidden sm:inline">● Live API</span>
    </span>
  ) : (
    <span
      className="shrink-0 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200"
      title="No Clothsy API key configured yet — try-ons return mock results"
    >
      <span className="sm:hidden">● Demo</span>
      <span className="hidden sm:inline">● Demo mode</span>
    </span>
  );
}
