"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Judge demo checklist (TryOn r8). Steps are built server-side from the
 * real catalogue (app/demo/page.tsx) so counts/names/links cannot drift
 * from the data. Ticks persist in this browser only (localStorage) so a
 * judge can leave for a step and come back; nothing is sent anywhere.
 */

export interface DemoStep {
  id: string;
  badge: string;
  title: string;
  doThis: string;
  expect: string;
  href: string;
  linkLabel: string;
  /** Verified original-listing URL, only where the catalogue carries one. */
  externalHref?: string;
  externalLabel?: string;
}

const STORAGE_KEY = "vt-demo-checklist-v1";

function loadTicks(ids: ReadonlySet<string>): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const ticks: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (ids.has(key) && value === true) ticks[key] = true;
    }
    return ticks;
  } catch {
    return {};
  }
}

export default function DemoChecklist({ steps }: { steps: DemoStep[] }) {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Load persisted ticks once on mount — deliberately a mount effect (not
    // a lazy initializer), same pattern as lib/cart.tsx, so server render
    // and first client paint agree and hydration never mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTicks(loadTicks(new Set(steps.map((s) => s.id))));
    // Steps are static per build; load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = steps.filter((s) => ticks[s.id]).length;

  function toggle(id: string, checked: boolean) {
    const next = { ...ticks, [id]: checked };
    setTicks(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full/blocked: ticks still work for this visit.
    }
  }

  function reset() {
    setTicks({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing else to do — in-memory state is already cleared.
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-ink">
          {done} of {steps.length} steps checked
          {done === steps.length ? " — demo complete. Thank you!" : ""}
        </p>
        <div className="flex gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Print checklist
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={done === 0}
            className="inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Reset ticks
          </button>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Demo checklist progress"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
        className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${steps.length ? (done / steps.length) * 100 : 0}%` }}
        />
      </div>

      <ol className="mt-6 space-y-4">
        {steps.map((step, i) => {
          const checked = Boolean(ticks[step.id]);
          const checkboxId = `demo-step-${step.id}`;
          return (
            <li
              key={step.id}
              className={`rounded-3xl bg-white p-5 ring-1 transition sm:p-6 ${
                checked ? "ring-accent/50" : "ring-ink/10"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-900 ring-1 ring-amber-200">
                  {step.badge}
                </span>
                <h2 className="min-w-0 text-base font-semibold text-ink sm:text-lg">{step.title}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                <strong className="text-ink">Do:</strong> {step.doThis}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
                <strong className="text-ink">Expect:</strong> {step.expect}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
                <Link
                  href={step.href}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {step.linkLabel} →
                </Link>
                {step.externalHref && (
                  <a
                    href={step.externalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold text-accent ring-1 ring-accent/40 transition hover:bg-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {step.externalLabel ?? "Original listing"} ↗
                  </a>
                )}
                <label
                  htmlFor={checkboxId}
                  className="ml-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink hover:bg-ink/5"
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => toggle(step.id, e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#c2410c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                  Checked
                </label>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs leading-relaxed text-ink/65">
        Ticks are stored only in this browser (localStorage) so you can leave for a step and come
        back — nothing about your run is sent to a server. Reset ticks clears them.
      </p>
    </div>
  );
}
