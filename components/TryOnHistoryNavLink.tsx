"use client";

import Link from "next/link";
import { useTryOnHistory } from "@/lib/tryOnHistory";
import { useLanguage } from "@/lib/i18n";

/** Header nav link for "My Try-Ons" local history with a count badge. */
export default function TryOnHistoryNavLink() {
  const { count } = useTryOnHistory();
  const { t } = useLanguage();
  return (
    <Link
      href="/my-tryons"
      aria-label={count > 0 ? t("nav.myTryOnsSaved", { count }) : t("nav.myTryOns")}
      className="relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1.5 hover:bg-ink/5 sm:min-h-0 sm:px-3"
    >
      {t("nav.myTryOns")}
      {count > 0 && (
        <span className="absolute -right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white sm:-top-0.5">
          {count}
        </span>
      )}
    </Link>
  );
}
