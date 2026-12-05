import type { Metadata } from "next";
import { Suspense } from "react";
import StyleFinder from "@/components/StyleFinder";

const TITLE = "Style Finder — pick an occasion & your weather · Velvet & Thread";
const DESCRIPTION =
  "Choose an occasion (Party, Work, Weekend, Cozy Winter, Date Night) and the weather you're dressing for — Cold, Mild or Warm, your pick, not a forecast — and get looks and pieces from our demo catalogue to try on with AI.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/style-finder" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/style-finder" },
};

export default function StyleFinderPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Style Finder</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        What should I wear?
      </h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Pick where you&apos;re going and the weather you&apos;re dressing for. We match looks and pieces from
        our catalogue using each garment&apos;s real category and fabric — then you can try any of them on.
      </p>
      <Suspense fallback={<p className="mt-8 text-ink/60">Loading Style Finder…</p>}>
        <StyleFinder />
      </Suspense>
    </div>
  );
}
