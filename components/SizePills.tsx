"use client";

/**
 * Size selector as visible pill buttons (Baymard: shoppers read all options
 * at a glance; a dropdown hides them). Shared by the product buy box and
 * Quick View so both always agree on the interaction.
 */
export default function SizePills({
  sizes,
  value,
  onChange,
  ariaLabel,
  small = false,
}: {
  sizes: string[];
  value: string;
  onChange: (size: string) => void;
  ariaLabel: string;
  small?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      {sizes.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => onChange(s)}
          className={`${small ? "min-w-9 px-2.5 py-2 text-xs" : "min-w-11 px-3 py-2.5 text-sm"} rounded-xl font-semibold ring-1 transition ${
            value === s
              ? "bg-ink text-white ring-ink"
              : "bg-white text-ink ring-ink/20 hover:ring-ink"
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
