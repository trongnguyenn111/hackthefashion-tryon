import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { LOOKS, getProduct, lookTotal } from "@/lib/products";
import { AddWholeLookButton } from "@/components/CartButtons";

export default function LookbookPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Shoppable lookbook</h1>
      <p className="mt-2 max-w-2xl text-ink/60">
        Complete outfits, styled and ready to try on. Open a look, try each piece on yourself with
        the AI fitting room, and shop the whole outfit in one go.
      </p>

      <div className="mt-8 space-y-10">
        {LOOKS.map((look, i) => (
          <article
            key={look.id}
            className="group animate-fade-up overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10 transition hover:shadow-[0_24px_60px_-30px_rgba(28,25,23,0.45)]"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <div className="grid lg:grid-cols-2">
              <div className={`relative min-h-[300px] overflow-hidden lg:min-h-[420px] ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <SafeImage
                  src={look.image}
                  alt={look.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                  Look {String(i + 1).padStart(2, "0")} · {look.productIds.length} pieces
                </span>
              </div>
              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Look</p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">{look.name}</h2>
                <p className="mt-2 leading-relaxed text-ink/65">{look.description}</p>

                <ul className="mt-5 space-y-3">
                  {look.productIds.map((pid) => {
                    const p = getProduct(pid);
                    if (!p) return null;
                    return (
                      <li key={pid} className="flex items-center gap-3">
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10">
                          <SafeImage src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${p.id}`} className="block truncate text-sm font-semibold text-ink hover:text-accent">
                            {p.name}
                          </Link>
                          <p className="text-xs text-ink/55">
                            ${p.price} · {p.fit}
                          </p>
                        </div>
                        <Link
                          href={`/product/${p.id}`}
                          className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/20 hover:ring-ink"
                        >
                          Try on →
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                  <p className="text-sm text-ink/60">
                    Whole look: <strong className="text-lg text-ink">${lookTotal(look)}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/product/${look.productIds[0]}`}
                      className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink active:scale-[0.98]"
                    >
                      Try the look
                    </Link>
                    <AddWholeLookButton productIds={look.productIds} total={lookTotal(look)} />
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
