"use client";

import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";
import { useLanguage } from "@/lib/i18n";

/** Heart toggle — used on product cards and product pages. */
export function WishlistButton({
  productId,
  productName,
  size = "md",
}: {
  productId: string;
  productName: string;
  size?: "sm" | "md";
}) {
  const { isWished, toggle } = useWishlist();
  const wished = isWished(productId);
  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={wished}
      aria-label={wished ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      title={wished ? "Saved to wishlist" : "Save to wishlist"}
      className={`flex items-center justify-center rounded-full transition active:scale-95 ${
        size === "sm" ? "h-8 w-8 text-base" : "h-10 w-10 text-lg"
      } ${
        wished
          ? "bg-accent text-white shadow-md ring-1 ring-accent"
          : "bg-white/95 text-ink ring-1 ring-ink/15 hover:ring-accent hover:text-accent"
      }`}
    >
      {wished ? "♥" : "♡"}
    </button>
  );
}

/** Header nav link with saved-count badge. */
export function WishlistNavLink() {
  const { count } = useWishlist();
  const { t } = useLanguage();
  return (
    <Link
      href="/wishlist"
      className="relative shrink-0 whitespace-nowrap rounded-full px-2 py-1.5 hover:bg-ink/5 sm:px-3"
    >
      {t("nav.wishlist")}
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
