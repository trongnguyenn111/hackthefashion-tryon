/**
 * formatPrice — the single place prices are turned into display strings.
 *
 * Rules (the verify suite depends on them, do not "improve"):
 * - Round to whole cents first (Math.round(n * 100)) so float dust from
 *   sums (e.g. 4.48 + 3.01) never leaks into a visible price.
 * - Whole dollars stay BARE: 750 -> "$750", 34 -> "$34", 119 -> "$119".
 * - Anything with cents gets exactly 2 decimals: 5.6 -> "$5.60",
 *   46.99 -> "$46.99", 36.76 -> "$36.76".
 * - No thousands separators, no "USD", no toLocaleString.
 *
 * Use ONLY for human-visible strings. Machine-readable numbers
 * (JSON-LD offers.price, sitemap, data used for math) stay raw numbers.
 */
export function formatPrice(n: number): string {
  const cents = Math.round(n * 100);
  if (cents % 100 === 0) return `$${cents / 100}`;
  return `$${(cents / 100).toFixed(2)}`;
}
