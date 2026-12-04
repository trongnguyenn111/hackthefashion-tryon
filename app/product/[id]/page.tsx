import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import TryOnStudio from "@/components/TryOnStudio";
import SizeFit from "@/components/SizeFit";
import ProductCard from "@/components/ProductCard";
import { AddToCartButton } from "@/components/CartButtons";
import { getProduct, PRODUCTS } from "@/lib/products";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const related = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);
  const fallbackRelated = related.length > 0 ? related : PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/shop" className="text-sm font-medium text-ink/60 hover:text-accent">
        ← Back to shop
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10">
            <SafeImage
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{product.category}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-sm text-ink/60">
            ★ {product.rating} · {product.reviews} reviews
          </p>
          <p className="mt-3 text-2xl font-bold text-ink">
            ${product.price}
            {product.compareAt && (
              <span className="ml-2 text-base font-normal text-ink/45 line-through">
                ${product.compareAt}
              </span>
            )}
          </p>
          <p className="mt-4 leading-relaxed text-ink/70">{product.blurb}</p>

          <div className="mt-5 space-y-2 text-sm text-ink/70">
            <p>
              <strong className="text-ink">Fit:</strong> {product.fit}
            </p>
            <p>
              <strong className="text-ink">Fabric:</strong> {product.fabric}
            </p>
            <p>
              <strong className="text-ink">Colours:</strong> {product.colors.join(" · ")}
            </p>
            <p>
              <strong className="text-ink">Sizes:</strong> {product.sizes.join(" · ")}
            </p>
          </div>

          <div className="mt-6">
            <AddToCartButton key={product.id} product={product} />
          </div>

          <div className="mt-6">
            <SizeFit key={product.id} product={product} />
          </div>
        </div>
      </div>

      {/* Product-page fitting room */}
      <section className="mt-12">
        <div className="mb-5">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Try this on — right here</h2>
          <p className="mt-1 text-ink/60">
            Upload your photo and see yourself in the {product.name}. No account needed.
          </p>
        </div>
        <TryOnStudio key={product.id} preselected={product} />
      </section>

      {/* Related */}
      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-tight text-ink">Complete the look</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {fallbackRelated.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
