import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "404 · Off the rack — Velvet & Thread",
  description:
    "That page or garment could not be found. Head back to the Velvet & Thread fitting room or browse the current collection to try something on.",
  robots: { index: false, follow: true },
});

export default function NotFound() {
  return (
    <section className="bg-cream text-ink">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">404 · Off the rack</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {"This look doesn't exist (yet)"}
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ink/65">
          We could not find the page or garment you were looking for. Head back to the fitting room
          or browse our current collection to try something on.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent"
          >
            Back to Home
          </Link>
          <Link
            href="/shop"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink"
          >
            Browse Shop
          </Link>
          <Link
            href="/lookbook"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink"
          >
            Explore Lookbook
          </Link>
        </div>
      </div>
    </section>
  );
}
