"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 600);
    }
    const raf = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label={t("backToTop.label")}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-20 right-4 z-30 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 transition hover:bg-accent active:scale-95 sm:right-6"
    >
      {t("backToTop.text")}
    </button>
  );
}
