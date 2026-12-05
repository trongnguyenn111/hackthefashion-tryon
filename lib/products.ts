// Sample catalogue for the demo store "VELVET & THREAD".
// Refreshed Dec 2026 for winter / holiday-season trends (LTK Dec 2026,
// Style Pulse, Accio sales data): faux fur (+390% searches), scarlet velvet
// party dressing, royal purple knits (+151%), elevated puffers ($1.2M top
// seller), knee-high boots.
// Garment photos are public direct HTTPS JPEGs (< 4 MB, no redirect), which
// the Clothsy API accepts directly as garmentImageUrl. Most are Unsplash;
// the four trend items use verified stable retail-CDN originals (Unsplash
// search was unreachable from this environment) — each was downloaded and
// visually confirmed to show the exact garment.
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
    id: "cropped-faux-fur-jacket",
    name: "Cropped Faux Fur Jacket",
    price: 119,
    compareAt: 159,
    category: "Outerwear",
    image:
      "https://cdn.shopify.com/s/files/1/0426/0370/8568/files/faux-fur-cropped-jacket_1200x.webp?v=1706806081",
    blurb:
      "Cloud-soft cropped faux fur with a high collar and voluminous sleeves. The statement layer of winter 2026 — wear it over everything.",
    fit: "Relaxed fit",
    fabric: "Plush faux fur, satin lining",
    colors: ["Ivory", "Espresso", "Blush"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 193,
    badge: "Trending",
  },
  {
    id: "scarlet-velvet-dress",
    name: "Scarlet Velvet Maxi Dress",
    price: 89,
    compareAt: 120,
    category: "Dresses",
    image:
      "https://www.12thtribe.com/cdn/shop/files/JONES_RED_VELVET_MAXI_DRESS_0941_de9d5910-2d2e-41f1-a85a-1bd5c6d09a3a.jpg?v=1705088141&width=3840",
    blurb:
      "Floor-skimming scarlet velvet with a strapless bodice and thigh slit. The little red dress of the season — made for candlelight and midnight toasts.",
    fit: "True to size",
    fabric: "Stretch velvet, fully lined",
    colors: ["Scarlet", "Burgundy", "Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 167,
    badge: "Trending",
  },
  {
    id: "royal-purple-mock-neck-sweater",
    name: "Royal Purple Mock-Neck Sweater",
    price: 58,
    compareAt: 78,
    category: "Tops",
    image:
      "https://i5.walmartimages.com/asr/20e28b22-89ed-41f1-8232-f79aa4de9fd6.966ad61829873c494f52e9b24eb5660a.jpeg",
    blurb:
      "Cashmere-blend mock-neck sweater in royal purple — the season's colour pop. Soft, warm, and instantly the focal point of any winter outfit.",
    fit: "True to size",
    fabric: "70% cashmere, 30% merino wool",
    colors: ["Royal Purple", "Burgundy", "Charcoal"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 214,
    badge: "Trending",
  },
  {
    id: "elevated-puffer-jacket",
    name: "Elevated Puffer Jacket",
    price: 129,
    compareAt: 169,
    category: "Outerwear",
    image: u("photo-1575667347408-1ccdba8d0ced"),
    blurb:
      "Technical insulation meets a polished silhouette — quilted puffer with a fur-trimmed hood. Winter's best-seller, upgraded.",
    fit: "True to size",
    fabric: "Recycled nylon shell, 800-fill down alternative",
    colors: ["Mustard", "Black", "Olive"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 342,
    badge: "Bestseller",
  },
  {
    id: "knee-high-leather-boots",
    name: "Knee-High Leather Boots",
    price: 139,
    compareAt: 179,
    category: "Shoes",
    image: "https://cdn.shopify.com/s/files/1/1939/8001/products/boots-566704.jpg",
    blurb:
      "Sleek knee-high leather boots with a buckle strap and low block heel. The finish that elevates dresses, skirts and tucked-in denim.",
    fit: "True to size",
    fabric: "Full-grain leather, rubber sole",
    colors: ["Black", "Cognac"],
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43"],
    rating: 4.7,
    reviews: 158,
    badge: "Trending",
  },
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
    id: "satin-slip-dress",
    name: "Satin Slip Dress",
    price: 79,
    compareAt: 110,
    category: "Dresses",
    image: u("photo-1572804013309-59a88b7e92f1"),
    blurb:
      "Bias-cut satin slip dress that skims, never clings. Adjustable straps, midi length — satin is the season's polished party texture.",
    fit: "True to size",
    fabric: "Sandwashed satin, 100% polyester",
    colors: ["Champagne", "Emerald", "Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 143,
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
    description:
      "Cropped faux fur over a white tee, slim jeans and knee-high boots — the winter off-duty uniform.",
    image: u("photo-1490481651871-ab68de25d43d"),
    productIds: ["cropped-faux-fur-jacket", "classic-white-tee", "slim-indigo-jeans", "knee-high-leather-boots"],
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    description:
      "Scarlet velvet dress with the faux fur jacket draped over shoulders. Holiday party, sorted.",
    image: u("photo-1519235106638-30cc49b5dbc5"),
    productIds: ["scarlet-velvet-dress", "cropped-faux-fur-jacket"],
  },
  {
    id: "soft-days",
    name: "Soft Days",
    description: "Knit hoodie, jeans and the elevated puffer. Comfort first, still put-together.",
    image: u("photo-1556821840-3a63f95609a7"),
    productIds: ["cozy-knit-hoodie", "slim-indigo-jeans", "elevated-puffer-jacket"],
  },
  {
    id: "royal-layer",
    name: "Royal Layer",
    description:
      "Royal purple knit layered over the satin slip dress, finished with knee-high boots. The season's colour, worn soft.",
    image:
      "https://i5.walmartimages.com/asr/20e28b22-89ed-41f1-8232-f79aa4de9fd6.966ad61829873c494f52e9b24eb5660a.jpeg",
    productIds: ["royal-purple-mock-neck-sweater", "satin-slip-dress", "knee-high-leather-boots"],
  },
];

export function lookTotal(look: Look): number {
  return look.productIds.reduce((sum, id) => sum + (getProduct(id)?.price ?? 0), 0);
}
