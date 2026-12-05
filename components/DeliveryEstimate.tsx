"use client";

import { useEffect, useState } from "react";

function addBusinessDays(from: Date, businessDays: number): Date {
  const d = new Date(from);
  d.setHours(12, 0, 0, 0);
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return d;
}

function computeEstimate(now: Date) {
  const cutoff = new Date(now);
  cutoff.setHours(14, 0, 0, 0);

  const pastCutoff = now.getTime() >= cutoff.getTime();
  if (pastCutoff) {
    cutoff.setDate(cutoff.getDate() + 1);
  }

  const shift = pastCutoff ? 1 : 0;
  const firstDate = addBusinessDays(now, 3 + shift);
  const lastDate = addBusinessDays(now, 5 + shift);

  const first = firstDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const last =
    firstDate.getMonth() === lastDate.getMonth()
      ? lastDate.toLocaleDateString("en-US", { day: "numeric" })
      : lastDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const diffMinutes = Math.max(1, Math.floor((cutoff.getTime() - now.getTime()) / 60_000));
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return { first, last, hours, minutes };
}

export default function DeliveryEstimate() {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Mount guard so server prerender and initial client paint match without hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const estimate = mounted && now ? computeEstimate(now) : null;

  return (
    <div className="rounded-2xl border border-ink/10 bg-white px-4 py-3.5 text-sm text-ink/70">
      <h2 className="text-sm font-bold text-ink">Delivery</h2>
      {!estimate ? (
        <p className="mt-1 text-sm text-ink/60">Calculating delivery…</p>
      ) : (
        <>
          <p className="mt-1">
            Estimated delivery:{" "}
            <strong className="font-semibold text-ink">
              {estimate.first} – {estimate.last}
            </strong>
          </p>
          <p className="mt-1 text-xs text-ink/65">
            Order within{" "}
            <span className="font-semibold text-accent">
              {estimate.hours}h {estimate.minutes}m
            </span>{" "}
            for delivery by {estimate.first}
          </p>
          <p className="mt-1 text-xs text-ink/45">(Demo — no real shipping)</p>
        </>
      )}
    </div>
  );
}
