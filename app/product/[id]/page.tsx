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
import { SITE_URL, pageMetadata } from "@/lib/seo";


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
  // No star rating in the meta description: catalogue ratings come from
  // retailer listings (see ProductReviews), they are not reviews
  // collected by this site, so they are not advertised to crawlers or
  // share cards. The rating stays visible on the page with its label.
  const description = `${product.blurb} Try it on with AI before you buy.`;
  return pageMetadata({
    title,
    description,
    path: `/product/${product.id}`,
    // Real pixel size of third-party catalogue photos varies and is not
    // verified per piece, so no width/height is declared.
    image: { url: product.image, alt: product.name },
  });
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  // Honest structured data (TryOn r10): this is a demo fitting room, not
  // the seller — nothing here can be bought or shipped (see /faq) — so
  // there is deliberately no `offers` block claiming a price or InStock
  // availability, and no `aggregateRating`: catalogue ratings were read
  // from retailer listings and the written reviews on this page are
  // labelled samples, so neither is presented to crawlers as this
  // site's own review data.
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/product/${product.id}`,
    url: `${SITE_URL}/product/${product.id}`,
    name: product.name,
    image: new URL(product.image, SITE_URL).toString(),
    description: product.blurb,
    category: product.category,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
  };

  const categoryPath = `/shop?category=${product.category}`;
  const categoryUrl = `${SITE_URL}${categoryPath}`;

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
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
              {
                "@type": "ListItem",
                position: 3,
                name: product.category,
                item: categoryUrl,
              },
              {
                "@type": "ListItem",
                position: 4,
                name: product.name,
                item: `${SITE_URL}/product/${product.id}`,
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs font-medium text-ink/65">
          <li>
            <Link href="/" className="hover:text-accent">Home</Link>
          </li>
          <li>
            <Link href="/shop" className="hover:text-accent">Shop</Link>
          </li>
          <li>
            <Link href={categoryPath} className="hover:text-accent">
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
            <p className="mt-2 text-sm text-ink/65">
              ★ {product.rating} · {product.reviews} {product.reviews === 1 ? "review" : "reviews"}
            </p>
          )}
          <p className="mt-3 text-2xl font-bold text-ink">
            {formatPrice(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-base font-normal text-ink/65 line-through">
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
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-ink/65">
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
          <p className="mt-1 text-ink/65">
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
