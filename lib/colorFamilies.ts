// Colour families for the Shop colour filter.
//
// Built ONLY from the `colors` values that already exist on each product —
// no new product field, no invented colours. Each catalogue colour name is
// mapped to a family by what the name itself says (e.g. "Scarlet",
// "Cherry", "Burgundy" → Red; "Silver", "Rose Gold", "Champagne" → Metallic).
// A two-colour name like "Navy / White" belongs to both families. A name
// that doesn't describe one colour ("Painted Lotus" — a painted pattern) is
// left unmapped rather than guessed.

import { PRODUCTS, type Product } from "@/lib/products";

export interface ColorFamily {
  id: string;
  label: string;
  /** Representative swatch colour for the filter button. */
  swatch: string;
  /** Catalogue colour names (exact `colors` values) in this family. */
  names: string[];
}

const FAMILY_DEFS: ColorFamily[] = [
  { id: "black", label: "Black", swatch: "#1c1917", names: ["Black", "Black wash"] },
  { id: "white-cream", label: "White & Cream", swatch: "#f3ead8", names: ["White", "Ivory", "Cream", "Ecru", "Navy / White"] },
  { id: "beige", label: "Beige & Camel", swatch: "#c9ad85", names: ["Oat", "Camel", "Tan", "Natural Palm"] },
  { id: "brown", label: "Brown", swatch: "#5a3a24", names: ["Espresso", "Chocolate", "Dark Brown", "Cognac", "Heather Brown", "Leopard Brown"] },
  { id: "red", label: "Red", swatch: "#b3122e", names: ["Scarlet", "Cherry", "Burgundy"] },
  { id: "pink", label: "Pink", swatch: "#e8879f", names: ["Blush", "Hot Pink"] },
  { id: "yellow", label: "Yellow", swatch: "#d9a521", names: ["Mustard"] },
  { id: "green", label: "Green", swatch: "#2f6b4a", names: ["Emerald", "Forest", "Olive"] },
  {
    id: "blue",
    label: "Blue",
    swatch: "#2c4a7a",
    names: ["Navy", "Navy / White", "Ocean Blue", "Periwinkle", "Indigo", "Dark Indigo", "Rinse", "Light Wash", "Mid Wash"],
  },
  { id: "purple", label: "Purple", swatch: "#5b2a86", names: ["Royal Purple", "Lavender"] },
  { id: "grey", label: "Grey", swatch: "#8a8d94", names: ["Grey", "Light Grey", "Charcoal", "Slate", "Leopard Grey"] },
  {
    id: "metallic",
    label: "Metallic",
    swatch: "linear-gradient(135deg, #e8e8ea 0%, #b9bcc2 35%, #e8d5a4 65%, #e0a899 100%)",
    names: ["Silver", "Champagne", "Rose Gold", "Bronze"],
  },
];

export function productInFamily(p: Product, family: ColorFamily): boolean {
  return p.colors.some((c) => family.names.includes(c));
}

/** Families that at least one product actually matches, with product counts. */
export const COLOR_FAMILIES: (ColorFamily & { count: number })[] = FAMILY_DEFS.map((f) => ({
  ...f,
  count: PRODUCTS.filter((p) => productInFamily(p, f)).length,
})).filter((f) => f.count > 0);

/** Catalogue colour names not mapped to any family (kept honest, not guessed). */
export const UNMAPPED_COLORS: string[] = [...new Set(PRODUCTS.flatMap((p) => p.colors))].filter(
  (c) => !FAMILY_DEFS.some((f) => f.names.includes(c)),
);
