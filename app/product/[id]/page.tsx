import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TryOnStudio from "@/components/TryOnStudio";
import SizeFit from "@/components/SizeFit";
import CompleteTheLook from "@/components/CompleteTheLook";
import ProductReviews from "@/components/ProductReviews";
import ProductBuy from "@/components/ProductBuy";
import ProductImageZoom from "@/components/ProductImageZoom";
import RecordView from "@/components/RecordView";
import DeliveryEstimate from "@/components/DeliveryEstimate";
import { colorHex, getProduct, PRODUCTS } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

const BASE = "https://hackthefashion-tryon-by-nguyentrongnguyen.vercel.app";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

/** Per-product metadata so a shared product link shows the right title,
 *  description and photo (Open Graph / Twitter card) instead of the generic
 *  site card. */
export async function generateMetadata({ params }: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return {};
  const title = `${product.name} — ${formatPrice(product.price)} · Velvet & Thread`;
  const ratingPart = product.rating !== undefined ? ` ★ ${product.rating} (${product.reviews} ${product.reviews === 1 ? "review" : "reviews"})` : "";
  const description = `${product.blurb} Try it on with AI before you buy.${ratingPart}`;
  return {
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: product.image, width: 900, height: 1200, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: new URL(product.image, BASE).toString(),
    description: product.blurb,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${BASE}/product/${product.id}`,
    },
  };
  if (product.rating !== undefined && product.reviews !== undefined) {
    productJsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviews,
    };
  }

  const categoryUrl = `${BASE}/shop?category=${product.category}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, item: { "@id": "/", "name": "Home" } },
              { "@type": "ListItem", position: 2, item: { "@id": "/shop", "name": "Shop" } },
              {
                "@type": "ListItem",
                position: 3,
                item: { "@id": categoryUrl, "name": product.category },
              },
              {
                "@type": "ListItem",
                position: 4,
                item: { "@id": `${BASE}/product/${product.id}`, "name": product.name },
                ariaCurrent: "page",
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs font-medium text-ink/60">
          <li>
            <Link href="/" className="hover:text-accent">Home</Link>
          </li>
          <li>
            <Link href="/shop" className="hover:text-accent">Shop</Link>
          </li>
          <li>
            <Link href={categoryUrl} className="hover:text-accent">
              {product.category}
            </Link>
          </li>
          <li aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>
      <RecordView productId={product.id} />

      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div>
          <ProductImageZoom product={product} />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{product.category}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
          {product.rating !== undefined && product.reviews !== undefined && (
            <p className="mt-2 text-sm text-ink/60">
              ★ {product.rating} · {product.reviews} {product.reviews === 1 ? "review" : "reviews"}
            </p>
          )}
          <p className="mt-3 text-2xl font-bold text-ink">
            {formatPrice(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-base font-normal text-ink/45 line-through">
                {formatPrice(product.compareAt)}
              </span>
            )}
          </p>
          {product.shopUrl && (
            <p className="mt-2 text-sm">
              <a
                href={product.shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent hover:underline"
              >
                {product.shopUrl.includes("shopee.vn")
                  ? "See the real Shopee listing this price comes from ↗"
                  : "See the real store listing this price comes from ↗"}
              </a>
            </p>
          )}
          <p className="mt-4 leading-relaxed text-ink/70">{product.blurb}</p>

          <div className="mt-5 space-y-2 text-sm text-ink/70">
            <p>
              <strong className="text-ink">Fit:</strong> {product.fit}
            </p>
            <p>
              <strong className="text-ink">Fabric:</strong> {product.fabric}
            </p>
            <p className="flex items-center gap-2">
              <strong className="text-ink">Colours:</strong>
              {product.colors.map((c) => (
                <span key={c} title={c} className="inline-flex items-center gap-1.5 text-ink/70">
                  <span
                    className="inline-block h-4 w-4 rounded-full ring-1 ring-ink/25"
                    style={{ backgroundColor: colorHex(c) }}
                  />
                  {c}
                </span>
              ))}
            </p>
            <p>
              <strong className="text-ink">Sizes:</strong> {product.sizes.join(" · ")}
            </p>
          </div>

          <div className="mt-6">
            <ProductBuy key={product.id} product={product} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-ink/60">
            <li>✓ Free shipping over $75 (demo)</li>
            <li>✓ 30-day returns</li>
            <li>✓ Try it on before you buy</li>
          </ul>

          <div className="mt-5">
            <DeliveryEstimate />
          </div>

          <div className="mt-6">
            <SizeFit key={product.id} product={product} />
          </div>
        </div>
      </div>

      {/* Complete the look — curated outfits or complementary pieces */}
      <CompleteTheLook key={product.id} product={product} />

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

      {/* Reviews + fit feedback */}
      <ProductReviews product={product} />
    </div>
  );
}
