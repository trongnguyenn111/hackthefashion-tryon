/**
 * Loading skeleton for a product page — mirrors the real layout (photo left,
 * title/price/buy box right) so navigation never shows a blank page or a
 * layout jump. Shown by Next.js while the product route loads.
 */
export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-label="Loading product">
      <div className="h-4 w-28 animate-pulse rounded-full bg-ink/10" />
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-[2rem] bg-ink/10" />
        <div>
          <div className="h-3 w-24 animate-pulse rounded-full bg-ink/10" />
          <div className="mt-3 h-9 w-3/4 animate-pulse rounded-xl bg-ink/10" />
          <div className="mt-3 h-4 w-40 animate-pulse rounded-full bg-ink/10" />
          <div className="mt-4 h-7 w-24 animate-pulse rounded-xl bg-ink/10" />
          <div className="mt-4 space-y-2">
            <div className="h-4 w-full animate-pulse rounded-full bg-ink/10" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-ink/10" />
          </div>
          <div className="mt-6 flex gap-2">
            <div className="h-11 w-11 animate-pulse rounded-xl bg-ink/10" />
            <div className="h-11 w-11 animate-pulse rounded-xl bg-ink/10" />
            <div className="h-11 w-11 animate-pulse rounded-xl bg-ink/10" />
            <div className="h-11 w-11 animate-pulse rounded-xl bg-ink/10" />
          </div>
          <div className="mt-3 h-12 w-full animate-pulse rounded-full bg-ink/10" />
        </div>
      </div>
    </div>
  );
}
