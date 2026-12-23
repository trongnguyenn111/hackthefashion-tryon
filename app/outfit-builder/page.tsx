import type { Metadata } from "next";
import OutfitBuilder from "@/components/OutfitBuilder";
import { PRODUCTS } from "@/lib/products";

const TITLE = "Outfit Builder — Simulated Top + Bottom Board · Velvet & Thread";
const DESCRIPTION =
  "Pick one real catalogue top and one real catalogue bottom and save a clearly labelled SIMULATED outfit board (two catalogue photos, shop link per piece) to My Try-Ons. Not an AI try-on: nobody is shown wearing the outfit, no photo is uploaded and no Clothsy credit is spent.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/outfit-builder" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/outfit-builder",
  },
};

export default function OutfitBuilderPage() {
  // Counts straight from the real catalogue categories (lib/outfitBuilder is
  // a client module for its canvas composite, so the server page reads the
  // catalogue directly).
  const topCount = PRODUCTS.filter((p) => p.category === "Tops").length;
  const bottomCount = PRODUCTS.filter((p) => p.category === "Bottoms").length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
        Simulated outfit board — not AI
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Outfit Builder
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/65 sm:text-base">
        Pair one real catalogue top ({topCount} in the catalogue) with one real catalogue bottom (
        {bottomCount} in the catalogue) and save the pair to My Try-Ons as a{" "}
        <strong>SIMULATED outfit board</strong> — the two catalogue photos stacked together, with
        the real price and shop link for each piece. Nobody is shown wearing the outfit: this is
        not an AI try-on, no photo is uploaded, and no Clothsy credit is spent. For a real AI
        result, try each piece on separately in the Studio.
      </p>
      <OutfitBuilder />
    </div>
  );
}
