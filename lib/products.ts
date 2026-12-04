// Sample catalogue for the demo store "VELVET & THREAD".
// Garment photos are public Unsplash images served over HTTPS, which the
// Clothsy API accepts directly as garmentImageUrl (no redirect, < 4 MB).
// Prices are in USD. Nothing here is a real listing — demo data only.

export type Category = "Tops" | "Dresses" | "Outerwear" | "Bottoms" | "Shoes";

export interface Product {
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  category: Category;
  image: string;
  blurb: string;
  fit: "True to size" | "Runs slim — size up" | "Runs roomy — size down" | "Relaxed fit";
  fabric: string;
  colors: string[];
  sizes: string[];
  rating: number;
  reviews: number;
  badge?: string;
}

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const PRODUCTS: Product[] = [
  {
    id: "classic-white-tee",
    name: "Classic White Tee",
    price: 24,
    compareAt: 32,
    category: "Tops",
    image: u("photo-1521572163474-6864f9cf17ab"),
    blurb: "Heavyweight organic cotton tee with a clean, structured drape. The wardrobe workhorse.",
    fit: "True to size",
    fabric: "100% organic cotton, 220 gsm",
    colors: ["White", "Black", "Ecru"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 312,
    badge: "Bestseller",
  },
  {
    id: "vintage-leather-jacket",
    name: "Vintage Leather Jacket",
    price: 129,
    compareAt: 189,
    category: "Outerwear",
    image: u("photo-1551028719-00167b16eac5"),
    blurb: "Full-grain leather biker with quilted shoulders and antique brass hardware. Ages beautifully.",
    fit: "Runs slim — size up",
    fabric: "Full-grain leather, quilted lining",
    colors: ["Tan", "Black"],
    sizes: ["S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 187,
    badge: "Limited",
  },
  {
    id: "floral-summer-dress",
    name: "Floral Summer Dress",
    price: 68,
    category: "Dresses",
    image: u("photo-1595777457583-95e059d581b8"),
    blurb: "Breezy midi dress in a hand-drawn floral print, with a smocked bodice and pockets.",
    fit: "True to size",
    fabric: "Viscose crepe, lined bodice",
    colors: ["Bloom", "Sage"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 254,
  },
  {
    id: "slim-indigo-jeans",
    name: "Slim Indigo Jeans",
    price: 59,
    compareAt: 79,
    category: "Bottoms",
    image: u("photo-1542272604-787c3835535d"),
    blurb: "Stretch selvedge denim in a deep indigo wash. Slim through the leg, never tight at the waist.",
    fit: "True to size",
    fabric: "98% cotton, 2% elastane selvedge denim",
    colors: ["Indigo", "Black wash"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.6,
    reviews: 428,
    badge: "Bestseller",
  },
  {
    id: "tailored-wool-blazer",
    name: "Tailored Wool Blazer",
    price: 149,
    category: "Outerwear",
    image: u("photo-1594938298603-c8148c4dae35"),
    blurb: "Half-canvassed wool blazer with a soft shoulder. Boardroom to dinner without a change.",
    fit: "Runs slim — size up",
    fabric: "Super 120s merino wool",
    colors: ["Charcoal", "Navy"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    rating: 4.9,
    reviews: 96,
  },
  {
    id: "cozy-knit-hoodie",
    name: "Cozy Knit Hoodie",
    price: 49,
    category: "Tops",
    image: u("photo-1556821840-3a63f95609a7"),
    blurb: "Brushed-back fleece hoodie with a double-lined hood and kangaroo pocket. Cloud-level comfort.",
    fit: "Relaxed fit",
    fabric: "80% cotton, 20% recycled polyester fleece",
    colors: ["Oat", "Slate", "Forest"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 521,
  },
  {
    id: "satin-slip-dress",
    name: "Satin Slip Dress",
    price: 79,
    compareAt: 110,
    category: "Dresses",
    image: u("photo-1572804013309-59a88b7e92f1"),
    blurb: "Bias-cut satin slip dress that skims, never clings. Adjustable straps, midi length.",
    fit: "True to size",
    fabric: "Sandwashed satin, 100% polyester",
    colors: ["Champagne", "Emerald", "Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 143,
  },
  {
    id: "everyday-tee-trio",
    name: "Everyday Tee Trio",
    price: 39,
    compareAt: 54,
    category: "Tops",
    image: u("photo-1523381210434-271e8be1f52b"),
    blurb: "Three soft everyday tees — white, black and heather grey — in one bundle. Zero decisions.",
    fit: "True to size",
    fabric: "Ring-spun cotton jersey",
    colors: ["White / Black / Grey"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.6,
    reviews: 689,
    badge: "Value bundle",
  },
  {
    id: "court-sneakers",
    name: "Court Sneakers",
    price: 89,
    category: "Shoes",
    image: u("photo-1549298916-b41d501d3772"),
    blurb: "Clean leather court sneakers with a cushioned cupsole. Goes with literally everything here.",
    fit: "True to size",
    fabric: "Full-grain leather upper, rubber cupsole",
    colors: ["White", "White / Gum"],
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
    rating: 4.8,
    reviews: 377,
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export const CATEGORIES: ("All" | Category)[] = ["All", "Tops", "Dresses", "Outerwear", "Bottoms", "Shoes"];

// Sample shopper photos (public Unsplash portraits) for one-click demo try-ons.
export const SAMPLE_PEOPLE = [
  {
    label: "Sample — Alex",
    url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Sample — Maya",
    url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80",
  },
];

// Shoppable lookbook: curated outfits made of catalogue products.
export interface Look {
  id: string;
  name: string;
  description: string;
  image: string;
  productIds: string[];
}

export const LOOKS: Look[] = [
  {
    id: "city-weekend",
    name: "City Weekend",
    description: "Leather jacket over a white tee, slim jeans and court sneakers — the off-duty uniform.",
    image: u("photo-1490481651871-ab68de25d43d"),
    productIds: ["vintage-leather-jacket", "classic-white-tee", "slim-indigo-jeans", "court-sneakers"],
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    description: "Floral midi dress with the blazer draped over shoulders. Dinner, sorted.",
    image: u("photo-1519235106638-30cc49b5dbc5"),
    productIds: ["floral-summer-dress", "tailored-wool-blazer"],
  },
  {
    id: "soft-days",
    name: "Soft Days",
    description: "Knit hoodie, tee trio staple and jeans. Comfort first, still put-together.",
    image: u("photo-1556821840-3a63f95609a7"),
    productIds: ["cozy-knit-hoodie", "everyday-tee-trio", "slim-indigo-jeans"],
  },
];

export function lookTotal(look: Look): number {
  return look.productIds.reduce((sum, id) => sum + (getProduct(id)?.price ?? 0), 0);
}
