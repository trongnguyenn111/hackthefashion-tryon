import type { ProductSource as ProductSourceData } from "@/lib/productSource";

/**
 * Compare-to-shop row shown next to a try-on result: the garment name plus
 * a "View original listing" link when the catalogue carries a verified
 * listing URL for that productId, otherwise an honest "Source unavailable"
 * (custom garment, unknown productId, or no verified listing — never a
 * guessed link).
 */
export default function ProductSource({
  source,
  className = "",
}: {
  source: Pick<ProductSourceData, "name" | "originalListingUrl">;
  className?: string;
}) {
  return (
    <p className={`text-xs leading-relaxed text-ink/65 ${className}`}>
      <span className="font-medium text-ink/75">{source.name}</span>
      {" · "}
      {source.originalListingUrl ? (
        <a
          href={source.originalListingUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`View original listing for ${source.name} (opens in a new tab)`}
          className="font-semibold text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          View original listing ↗
        </a>
      ) : (
        <span>Source unavailable</span>
      )}
    </p>
  );
}
