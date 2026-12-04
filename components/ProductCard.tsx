import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { QuickAddButton } from "@/components/CartButtons";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 transition hover:shadow-[0_20px_50px_-25px_rgba(28,25,23,0.4)]">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream">
          <SafeImage
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              {product.badge}
            </span>
          )}
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">{product.category}</p>
            <Link href={`/product/${product.id}`}>
              <h3 className="mt-0.5 font-semibold text-ink hover:text-accent">{product.name}</h3>
            </Link>
          </div>
          <p className="whitespace-nowrap text-sm font-bold text-ink">
            ${product.price}
            {product.compareAt && (
              <span className="ml-1 text-xs font-normal text-ink/45 line-through">${product.compareAt}</span>
            )}
          </p>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink/60">{product.blurb}</p>
        <p className="mt-2 text-xs text-ink/50">
          ★ {product.rating} ({product.reviews} reviews) · {product.fit}
        </p>
        <Link
          href={`/product/${product.id}`}
          className="mt-3 block rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-accent"
        >
          Try it on
        </Link>
        <QuickAddButton product={product} />
      </div>
    </article>
  );
}
