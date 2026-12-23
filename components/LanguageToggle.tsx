"use client";

import { useLanguage, type Lang } from "@/lib/i18n";

/**
 * VI / EN segmented toggle for the main interface (TryOn r13). The choice
 * persists in localStorage ("vt-lang", see lib/i18n.tsx); strings without a
 * translation fall back to English instead of rendering blank.
 */
const OPTIONS: { lang: Lang; label: string; ariaLabel: string }[] = [
  { lang: "vi", label: "VI", ariaLabel: "Tiếng Việt" },
  { lang: "en", label: "EN", ariaLabel: "English" },
];

export default function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className="inline-flex shrink-0 items-center rounded-full ring-1 ring-ink/20"
    >
      {OPTIONS.map((option) => {
        const active = lang === option.lang;
        return (
          <button
            key={option.lang}
            type="button"
            onClick={() => setLang(option.lang)}
            aria-pressed={active}
            aria-label={option.ariaLabel}
            lang={option.lang}
            className={`inline-flex min-h-11 items-center justify-center rounded-full px-2.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              active ? "bg-ink text-white" : "text-ink hover:bg-ink/5"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
