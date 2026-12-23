import type { Metadata } from "next";
import Link from "next/link";
import { LOOKS, PRODUCTS } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Our Story — Velvet & Thread",
  description:
    "Why we built Velvet & Thread: an AI virtual fitting room, SizeFit recommender, and shoppable lookbook created for HackTheFashion Global'26.",
  ogDescription:
    "How Velvet & Thread pairs AI virtual try-on with practical size guidance to take the guesswork out of shopping online.",
  path: "/about",
});

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Upload your photo",
    body: "Start with a clear, full-length, front-facing photo (JPEG or PNG up to 4 MB), or test straight away with one of our sample portraits. No account or app install is needed, and your chosen photo stays ready in your browser session as you move from one piece to another.",
  },
  {
    step: "02",
    title: "Pick from the shop — or upload what you already own",
    body: `Choose any of the ${PRODUCTS.length} pieces in our catalogue, step through a styled outfit in the lookbook, or photograph a garment from your own wardrobe flat in good light and upload it directly.`,
  },
  {
    step: "03",
    title: "See yourself wearing it in ~30 seconds, with size guidance",
    body: "Compare before and after side by side, check how the silhouette drapes on your frame, and pair the visual preview with our SizeFit recommendation and fit feedback before adding to your bag.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Header */}
      <header className="animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          Velvet &amp; Thread · About
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Our story
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/65">
          Online fashion gives you endless choice, yet still asks you to guess how a piece will look
          and fit on you. We built Velvet &amp; Thread to close the gap between the product photo
          and the mirror.
        </p>
      </header>

      <div className="mt-10 space-y-6">
        {/* a. The problem */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">The problem</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Guessing your size online leads to avoidable returns
          </h2>
          <p className="mt-3 leading-relaxed text-ink/70">
            Studio photos show how a garment sits on one model under studio clips and lighting — not
            how the cut, length, or colour works on you, or whether your usual size runs slim in
            that fabric. When shoppers cannot tell if something will fit, they bracket sizes or send
            parcels back.
          </p>
          <p className="mt-3 leading-relaxed text-ink/70">
            Better guidance genuinely helps: Zalando reported avoiding roughly 8% of size-related
            returns in 2025 through improved fit guidance. Velvet &amp; Thread builds on that same
            practical premise — give shoppers an honest look at both drape and sizing before they
            check out.
          </p>
        </section>

        {/* b. The solution */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">The solution</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            One flow from &ldquo;see it on me&rdquo; to checkout
          </h2>
          <p className="mt-3 leading-relaxed text-ink/70">
            Instead of treating virtual try-on as a standalone gimmick, we wove four everyday
            shopping tools into a single path:
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            <li className="rounded-2xl bg-cream p-4 ring-1 ring-ink/10">
              <p className="text-sm font-semibold text-ink">AI virtual fitting room</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">
                Embedded on the homepage, on every product page, and inside the lookbook — including
                support for clothes you already own.
              </p>
            </li>
            <li className="rounded-2xl bg-cream p-4 ring-1 ring-ink/10">
              <p className="text-sm font-semibold text-ink">SizeFit recommender</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">
                Adjusts your usual size by each piece&apos;s catalogue fit label (slim, roomy,
                relaxed, or true to size) and labels its own confidence honestly — low, because
                the catalogue has no sourced garment measurements to check against.
              </p>
            </li>
            <li className="rounded-2xl bg-cream p-4 ring-1 ring-ink/10">
              <p className="text-sm font-semibold text-ink">Shoppable lookbook</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">
                {LOOKS.length} complete outfits you can try on piece by piece with a single photo,
                then add to your bag individually or all at once.
              </p>
            </li>
            <li className="rounded-2xl bg-cream p-4 ring-1 ring-ink/10">
              <p className="text-sm font-semibold text-ink">Unified cart &amp; compare</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">
                Move straight from a fitting-room preview and recommended size into your cart,
                wishlist, or side-by-side comparison without losing your place.
              </p>
            </li>
          </ul>
        </section>

        {/* c. How it works */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">How it works</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Three steps, under a minute
          </h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="rounded-2xl bg-cream p-5 ring-1 ring-ink/10">
                <p className="text-sm font-bold text-accent">{item.step}</p>
                <h3 className="mt-2 font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* d. The technology */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">The technology</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Next.js 16 and an asynchronous Clothsy try-on pipeline
          </h2>
          <p className="mt-3 leading-relaxed text-ink/70">
            Velvet &amp; Thread runs on Next.js 16 (App Router, React 19, strict TypeScript, and
            Tailwind CSS) paired with the Clothsy AI try-on API. Rendering a realistic garment
            try-on takes around 30 seconds, so holding a single HTTP request open until the image
            finishes would risk serverless timeouts and brittle connections.
          </p>
          <p className="mt-3 leading-relaxed text-ink/70">
            Instead, our server route (<code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs text-ink">POST /api/tryon</code>)
            validates the files and consent flag, uploads the image bytes to Clothsy, starts the
            render job, and immediately returns <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs text-ink">202 Accepted</code>{" "}
            with a <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs text-ink">tryOnId</code>. The client then polls{" "}
            <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs text-ink">GET /api/tryon?id=…</code> every few seconds
            until the finished image is ready. The Clothsy API key lives strictly in server-side
            environment variables and is never included in browser code.
          </p>
        </section>

        {/* e. Privacy & consent */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Privacy &amp; consent
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Clear rules around photos and AI labels
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink/70 sm:text-base">
            <li>
              <strong className="text-ink">Explicit consent required:</strong> Your photo is sent to
              the Clothsy AI try-on service only after you tick the consent checkbox confirming the
              person pictured is an adult who has agreed to the try-on.
            </li>
            <li>
              <strong className="text-ink">Automatic deletion:</strong> Uploaded try-on photos are
              used strictly to generate your preview and are deleted automatically — we do not build
              shopper profiles or retain a gallery on our server.
            </li>
            <li>
              <strong className="text-ink">Honest labelling:</strong> Every rendered preview is
              explicitly badged as AI-generated. When no live Clothsy API key is configured on the
              server, the header badge and studio switch into a clearly labelled{" "}
              <strong className="text-ink">Demo mode</strong> (mock preview) so visitors always know
              what they are looking at until a live key is active.
            </li>
          </ul>
        </section>

        {/* f. Built for */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Built for</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            HackTheFashion Global&apos;26 · Try-On Commerce track
          </h2>
          <p className="mt-3 leading-relaxed text-ink/70">
            Designed and built by <strong className="text-ink">Trọng Nguyễn Web Studio</strong> for
            HackTheFashion Global&apos;26 (Try-On Commerce track). All {PRODUCTS.length} garments,
            prices, and sample reviews on Velvet &amp; Thread form a demonstration catalogue —
            checkout is a demo experience only: no payment is taken and nothing is physically
            shipped.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/#studio"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent active:scale-[0.98]"
            >
              Open the fitting room
            </Link>
            <Link
              href="/shop"
              className="rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink active:scale-[0.98]"
            >
              Browse the shop
            </Link>
            <Link
              href="/lookbook"
              className="rounded-full px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink active:scale-[0.98]"
            >
              Explore the lookbook
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
