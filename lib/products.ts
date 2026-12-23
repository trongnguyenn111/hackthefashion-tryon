// Sample catalogue for the demo store "VELVET & THREAD".
// Refreshed Dec 2026: Honest catalogue (truth audit verification).
// Products verified Dec 5, 2026 from real retail stores.
// Prices are real store prices.
// Ratings appear ONLY where verified; unverified items have no rating/reviews.
// 9 items still excluded (8 Shopee items blocked + N29 Akivide Fair Isle,
// image↔brand not proven). 31 items in catalogue.

export type Category = "Tops" | "Dresses" | "Outerwear" | "Bottoms" | "Shoes" | "Accessories";

export type FitLabel =
  | "True to size"
  | "Runs slim — size up"
  | "Runs roomy — size down"
  | "Relaxed fit";

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  compareAt?: number;
  category: Category;
  image: string;
  blurb: string;
  fit: FitLabel;
  fabric: string;
  colors: string[];
  sizes: string[];
  rating?: number;
  reviews?: number;
  badge?: string;
  /** Real store listing this price comes from (only set where the price is
   *  anchored to one exact listing — e.g. the two Shopee-anchored heritage
   *  pieces). Rendered on the product page as "See the real listing". */
  shopUrl?: string;
  /** Sourced garment measurements (TryOn r5). Only set when the measurements
   *  were actually copied from `sourceUrl` for this exact piece, keyed by
   *  size labels in `sizes`. No catalogue entry carries one yet, so the UI
   *  reports "size data unavailable from source" instead of showing a
   *  generic chart. See lib/sizeFit.ts. */
  sizeChart?: {
    sourceUrl: string;
    sourceLabel: string;
    measurements: Record<string, string>;
  };
}

export const PRODUCTS: Product[] = [
  {
    id: "flygo-faux-fur-cropped-jacket",
    name: "Flygo Fluffy Faux Fur Cropped Jacket",
    brand: "Flygo",
    price: 43.67,
    category: "Outerwear",
    image: "https://soniabegonia.com/wp-content/uploads/2026/11/apparis-faux-fur-coat-alternatives-flygo.jpg",
    blurb: "Cropped faux fur jacket with a high collar and voluminous sleeves. Statement outerwear for winter 2026.",
    fit: "True to size",
    fabric: "Faux fur",
    colors: ["Brown"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "omoone-leopard-faux-fur-coat",
    name: "Omoone Leopard Faux Fur Coat",
    brand: "Omoone",
    price: 37.59,
    compareAt: 46.99,
    category: "Outerwear",
    image: "https://soniabegonia.com/wp-content/uploads/2026/11/apparis-faux-fur-coat-alternatives-omoone.jpg",
    blurb: "Leopard print faux fur coat with a wide collar. Animal print is a key trend this season.",
    fit: "True to size",
    fabric: "Faux fur",
    colors: ["Leopard"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.1,
    reviews: 1100,
  },
  {
    id: "yimoon-faux-fur-lapel-jacket",
    name: "Yimoon Fluffy Faux Fur Lapel Jacket",
    brand: "Yimoon",
    price: 36.76,
    category: "Outerwear",
    image: "https://soniabegonia.com/wp-content/uploads/2026/11/apparis-faux-fur-coat-alternatives-yimoon.jpg",
    blurb: "Fluffy faux fur lapel jacket in an elegant cream hue. A cosy, chic layer.",
    fit: "True to size",
    fabric: "Faux fur",
    colors: ["Cream"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.6,
    reviews: 450,
  },
  {
    id: "madden-nyc-faux-fur-jacket",
    name: "Madden NYC Faux Fur Jacket",
    brand: "Madden NYC",
    price: 32.00,
    category: "Outerwear",
    image: "https://soniabegonia.com/wp-content/smush-webp/2026/11/apparis-faux-fur-coat-alternatives-madden.jpg.webp",
    blurb: "Classic faux fur jacket in camel. Effortlessly stylish for cold days.",
    fit: "True to size",
    fabric: "Faux fur",
    colors: ["Camel"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.4,
    reviews: 150,
  },
  {
    id: "brown-suede-barn-jacket",
    name: "Cognac Suede Barn Jacket",
    brand: "Mint Velvet",
    price: 450,
    compareAt: 750,
    category: "Outerwear",
    image: "https://mintvelvet.com/cdn/shop/files/cognac-suede-barn-jacket_021040285_1_202601301209.jpg?v=1769774948&width=996",
    blurb: "Cognac suede barn jacket with a dark leather collar and patch pockets. A premium, textured layer.",
    fit: "True to size",
    fabric: "Suede",
    colors: ["Brown"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "silver-sequin-midi-dress",
    name: "Textured Sequin Sleeveless Midi Dress",
    brand: "Karen Millen",
    price: 119,
    compareAt: 299,
    category: "Dresses",
    image: "https://mediahub.karenmillen.com/bkk21041_silver_xl",
    blurb: "Head-to-toe silver sequins on a sleeveless midi dress. Perfect for festive events.",
    fit: "True to size",
    fabric: "Sequin",
    colors: ["Silver"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "brown-sequin-backless-gown",
    name: "Chocolate Brown Scoop Sequin Maxi Dress",
    brand: "PrettyLittleThing",
    price: 46.80,
    compareAt: 156,
    category: "Dresses",
    image: "https://mediahub.prettylittlething.com/cnr1907_chocolate%20brown_xl?qlt=70&w=549&ssz=true&dpr=1",
    blurb: "Floor-length chocolate sequin gown with an open scoop back.",
    fit: "True to size",
    fabric: "Sequin",
    colors: ["Brown"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "jones-emerald-velvet-maxi-dress",
    name: "Jones Emerald Velvet Maxi Dress",
    brand: "12th Tribe",
    price: 94,
    category: "Dresses",
    image: "https://www.12thtribe.com/cdn/shop/files/JonesEmeraldVelvetLurexMaxiDress-1.jpg?v=1730155408&width=1200",
    blurb: "Emerald velvet maxi dress with a flattering silhouette. A verified party best seller.",
    fit: "True to size",
    fabric: "Velvet",
    colors: ["Green"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 17,
    badge: "Best seller",
  },
  {
    id: "blondie-nites-sequin-minidress",
    name: "Blondie Nites Sequin Minidress",
    brand: "Nordstrom",
    price: 129,
    category: "Dresses",
    image: "https://n.nordstrommedia.com/it/bc00b3dc-839a-4237-8f48-057b47bff145.jpeg?crop=pad&w=780&h=1196",
    blurb: "Sparkling sequin minidress designed for late-night festivities.",
    fit: "True to size",
    fabric: "Sequin",
    colors: ["Purple"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 5.0,
    reviews: 1,
  },
  {
    id: "ao-dai-vietnam",
    name: "Áo Dài Việt Nam",
    brand: "Velvet & Thread",
    // Price anchored live 2026-12-06 to ONE Shopee listing (opened, JSON-LD):
    // "Áo dài trắng truyền thống 4 tà may sẵn vải lụa cao cấp 2 lớp dày dặn
    // giá rẻ đẹp" — 112.000₫ (sale) / 140.000₫ (gốc), -20%, 4.85★ (34 ratings).
    // 112.000 / 25.000 = $4.48; 140.000 / 25.000 = $5.60.
    // (Round-14 $19/$29 was still above this listing's whole range — user
    // asked for the real market price, so the listing's own "from" price is
    // used. The listing is a white áo dài; the catalogue photo is a generic
    // purple áo dài image, kept from the audit.)
    // Round 18: the SAME listing's rating is now shown too — 4.85★ from 34
    // ratings, read live from the listing's JSON-LD on 2026-12-06 (see the
    // Round-14 price-fix addendum). Real data, not sample data.
    rating: 4.85,
    reviews: 34,
    price: 4.48,
    compareAt: 5.6,
    shopUrl: "https://shopee.vn/product/337678144/14601017019",
    category: "Dresses",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/%C3%81o_D%C3%A0i_2014.jpg/960px-%C3%81o_D%C3%A0i_2014.jpg",
    blurb: "Traditional Vietnamese áo dài, a silk-blend tunic worn with trousers. A piece of Vietnamese heritage.",
    fit: "True to size",
    fabric: "Silk",
    colors: ["Purple"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "cream-chunky-knit-sweater",
    name: "Cream Chunky Knit Sweater",
    brand: "Ralph Lauren",
    price: 228,
    category: "Tops",
    image: "https://dtcralphlauren.scene7.com/is/image/PoloGSI/s7-AI290P08708001_alternate10?$rl_4x5_pdp$",
    blurb: "Luxurious wool-cashmere cable knit sweater in cream.",
    fit: "True to size",
    fabric: "Wool-cashmere cable knit",
    colors: ["Cream"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "red-turtleneck-sweater",
    name: "Red Turtleneck Sweater",
    brand: "Joom",
    price: 34,
    category: "Tops",
    image: "https://img.joomcdn.net/88eafb19449a293740ca2d61ce2359cb08328849_original.jpeg",
    blurb: "Classic red turtleneck in a fine, soft knit.",
    fit: "True to size",
    fabric: "Knit",
    colors: ["Red"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "navy-off-shoulder-striped-sweater",
    name: "Navy Off-Shoulder Striped Sweater",
    brand: "Mooyius",
    price: 66,
    category: "Tops",
    image: "https://mooyius.com/cdn/shop/files/1787742936.6475.38a1cee1fe58b1f417320ec7385ff8a4.jpg?v=1787743300&width=1200",
    blurb: "Chic navy-and-white striped knit featuring an off-shoulder neckline.",
    fit: "True to size",
    fabric: "Knit",
    colors: ["Navy", "White"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "allegra-k-metallic-pleated-midi-skirt",
    name: "Allegra K Metallic Pleated Midi Skirt",
    brand: "Allegra K",
    price: 36.99,
    category: "Bottoms",
    image: "https://m.media-amazon.com/images/I/71OAw26YA-L._AC_SL640_.jpg",
    blurb: "Metallic pleated midi skirt that catches the light with every move.",
    fit: "True to size",
    fabric: "Metallic pleated",
    colors: ["Gold"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "wide-leg-jeans",
    name: "Extra High Rise Stride Wide-Leg Jeans",
    brand: "Gap",
    price: 74,
    compareAt: 79.95,
    category: "Bottoms",
    image: "https://www.gap.com/webcontent/0057/332/932/cn57332932.jpg",
    blurb: "High-rise wide-leg jeans in a classic indigo wash.",
    fit: "True to size",
    fabric: "Denim",
    colors: ["Blue"],
    sizes: ["26", "28", "30", "32", "34", "36"],
  },
  {
    id: "santiny-faux-leather-leggings",
    name: "SANTINY Faux Leather Leggings",
    brand: "SANTINY",
    price: 32.99,
    category: "Bottoms",
    image: "https://img.ltwebstatic.com/v4/j/spmp/2025/06/30/31/1751265954b8612100e7e42093cb1c4e756c64ffc6_thumbnail_750x999.webp",
    blurb: "Faux leather leggings with a flattering high-waist fit.",
    fit: "True to size",
    fabric: "Faux leather",
    colors: ["Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "dreampairs-block-heel-pumps",
    name: "DREAM PAIRS Pointed Toe Block-Heel Pumps",
    brand: "DREAM PAIRS",
    price: 32.99,
    category: "Shoes",
    image: "https://cdnimg.dreampairs.com/thumbnail/600x600/dreampairshoes/product/product/2024-02-01/8366/03:39--NUDE-PU8.jpg",
    blurb: "Versatile nude pumps with a sturdy block heel.",
    fit: "True to size",
    fabric: "Nude block heel",
    colors: ["Beige"],
    sizes: ["5", "6", "7", "8", "9", "10"],
  },
  {
    id: "knee-high-leather-boots",
    name: "Knee-High Leather Boots",
    brand: "Velvet & Thread",
    price: 139,
    category: "Shoes",
    image: "https://cdn.shopify.com/s/files/1/1939/8001/products/boots-566704.jpg",
    blurb: "Classic knee-high leather boots.",
    fit: "True to size",
    fabric: "Leather",
    colors: ["Black"],
    sizes: ["5", "6", "7", "8", "9", "10"],
  },
  {
    id: "pavoi-pearl-drop-earrings",
    name: "PAVOI Freshwater Pearl Drop Earrings",
    brand: "PAVOI",
    price: 23.95,
    category: "Accessories",
    image: "https://www.pavoi.com/cdn/shop/files/LBC-Y97Y_1200x1200.jpg?v=1752331705",
    blurb: "Elegant freshwater pearl drop earrings.",
    fit: "True to size",
    fabric: "Freshwater pearl",
    colors: ["White"],
    sizes: ["One size"],
  },
  {
    id: "non-la-vietnam",
    name: "Nón Lá Việt Nam",
    brand: "Velvet & Thread",
    // Price anchored live 2026-12-06 to ONE Shopee listing (opened, JSON-LD):
    // "Nón lá trắng, Nón Huế giá rẻ, dày dặn, 16 vành, 40 cm, đi mưa, biểu
    // diễn văn nghệ, giá xưởng" — 75.330₫ single price, 5.00★ (34 ratings).
    // 75.330 / 25.000 = $3.01. No compareAt: the listing shows no original
    // (strikethrough) price. (Round-14 $6/$9 was still ~2x this listing —
    // user asked for the real market price.)
    // Round 18: the SAME listing's rating is now shown too — 5.00★ from 34
    // ratings, read live from the listing's JSON-LD on 2026-12-06 (see the
    // Round-14 price-fix addendum). Real data, not sample data.
    rating: 5,
    reviews: 34,
    price: 3.01,
    shopUrl: "https://shopee.vn/product/1106204374/24258964356",
    category: "Accessories",
    image: "https://down-vn.img.susercontent.com/file/463a62ee0bee02c000a5a46f2c56abd1@resize_w2048_nl",
    blurb: "Traditional Vietnamese palm leaf hat. A symbol of Vietnamese heritage.",
    fit: "True to size",
    fabric: "Palm leaf",
    colors: ["Beige"],
    sizes: ["One size"],
  },
  {
    id: "gago-ao-dai-yem-set",
    name: "Set Áo Dài Yếm Kèm Quần GAGO Brand",
    brand: "GAGO Brand",
    price: 10.62,
    category: "Dresses",
    image: "https://down-vn.img.susercontent.com/file/vn-11134207-81ztc-mwclbkqgk26o5c",
    blurb: "Red áo dài yếm set with trousers, perfect for Tết 2027.",
    fit: "True to size",
    fabric: "Đũi (ramie)",
    colors: ["Red"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "mdu-satin-midi-dress",
    name: "Váy MDU5882 Lụa Twist Satin Dáng Xòe Midi",
    brand: "MDU",
    price: 27.04,
    category: "Dresses",
    image: "https://down-vn.img.susercontent.com/file/vn-11134207-820l4-mjtajhzt4yddc4",
    blurb: "Red satin midi dress with square neck and bow detail.",
    fit: "True to size",
    fabric: "Satin",
    colors: ["Red"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "fair-isle-knit-set",
    name: "Set Áo Len 2 Món: Cardigan + Áo Len Fair Isle",
    brand: "Velvet & Thread",
    price: 11.51,
    category: "Tops",
    image: "https://down-vn.img.susercontent.com/file/vn-11134207-81ztc-mr2e04gyxvk262",
    blurb: "Two-piece knit set featuring a coffee-brown cardigan and Fair Isle sweater.",
    fit: "True to size",
    fabric: "Knit",
    colors: ["Brown"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  // --- Round 14B additions (8 verified products) ---
  {
    id: "zara-sequin-midi-dress",
    name: "ZW Collection Sequinned Slip Dress",
    brand: "Zara",
    price: 105,
    category: "Dresses",
    image: "https://static.zara.net/assets/public/9918/1fcb/4f3b4992b8c6/56f89dbe857b/02609108808-a1/02609108808-a1.jpg?ts=1714665003899&w=1024",
    blurb: "Silver sequin slip dress with thin spaghetti straps and a midi length — party-ready.",
    fit: "True to size",
    fabric: "Sequin",
    colors: ["Silver"],
    sizes: ["XS", "S", "M", "L", "XL"],
    // Original price 89,95 EUR at Zara Estonia, converted ≈$105 at ~1.17 (audit).
    // Name follows the Zara listing ("sequinned slip dress") — the audit called it
    // "Sequin Tulle Midi" but the photo shows no tulle layer, so the name follows
    // the listing.
  },
  {
    id: "zara-polka-dot-halter-midi-dress",
    name: "Polka Dot Halter Midi Dress",
    brand: "Zara",
    price: 70,
    category: "Dresses",
    image: "https://static.zara.net/assets/public/58eb/e8b7/648749ce8522/c23cefad022e/01165169043-a1/01165169043-a1.jpg?ts=1787845625300&w=750&f=auto",
    blurb: "Navy midi dress with white polka dots and a halter neckline.",
    fit: "True to size",
    fabric: "Lightweight woven",
    colors: ["Navy / White"],
    sizes: ["XS", "S", "M", "L", "XL"],
    // Original price 59,95 EUR, converted ≈$70.
    // Fabric is described only as seen in the photo — no specific fibre claim.
  },
  {
    id: "lomon-sherpa-fleece-vest",
    name: "LOMON Fuzzy Sherpa Fleece Vest",
    brand: "LOMON",
    price: 32.99,
    category: "Outerwear",
    image: "https://m.media-amazon.com/images/I/71-EI9mf3dL._AC_SL1300_.jpg",
    shopUrl: "https://www.amazon.com/dp/B0D7HQXR99",
    blurb: "Fuzzy sherpa fleece vest with a full zip, high collar and side pockets.",
    fit: "True to size",
    fabric: "Sherpa fleece",
    colors: ["Light Grey"],
    sizes: ["XS", "S", "M", "L", "XL"],
    // Image↔SKU B0D7HQXR99 identity not proven via the DP page (Amazon CDN
    // image, matched against the audit description).
  },
  {
    id: "amazon-essentials-bootcut-jeans",
    name: "Amazon Essentials Mid-Rise Slim Bootcut Jeans",
    brand: "Amazon Essentials",
    price: 20.9,
    category: "Bottoms",
    image: "https://m.media-amazon.com/images/I/81Hten6Gv9L.jpg",
    shopUrl: "https://www.amazon.com/dp/B07RMLM4MR",
    blurb: "Mid-rise stretchy slim bootcut jeans in a new dark wash, with 5 pockets and a button closure.",
    fit: "True to size",
    fabric: "Stretch denim",
    colors: ["Dark Indigo"],
    // Same-type item in the file is wide-leg-jeans (Bottoms, jeans) — sold
    // in numeric waist sizes, not XS–XL.
    sizes: ["26", "28", "30", "32", "34", "36"],
  },
  {
    id: "btfbm-satin-midi-skirt",
    name: "BTFBM Satin Midi Skirt with Pockets",
    brand: "BTFBM",
    price: 19.99,
    category: "Bottoms",
    image: "https://m.media-amazon.com/images/I/61ihmY2dukL._AC_SL3840_.jpg",
    shopUrl: "https://www.amazon.com/dp/B0F13X61LR",
    blurb: "High-waisted satin midi skirt with pockets and a front slit.",
    fit: "True to size",
    fabric: "Satin",
    colors: ["Cream"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "kate-kasin-suede-mini-skirt",
    name: "Kate Kasin Suede Mini Pencil Skirt",
    brand: "Kate Kasin",
    price: 28.33,
    category: "Bottoms",
    image: "https://m.media-amazon.com/images/I/81a5LHfAOfL._AC_SL1000_.jpg",
    blurb: "High-waisted suede mini pencil skirt in burnt orange with front patch pockets and button closure.",
    fit: "True to size",
    fabric: "Suede",
    colors: ["Burnt Orange"],
    sizes: ["XS", "S", "M", "L", "XL"],
    // NO shopUrl (audit has no ASIN). NOTE: the SL1000 image was already
    // verified by eye by the coordinator (burnt-orange suede mini, 2 front
    // patch pockets, 1 button) — use it as given. "Burnt Orange" has no colour
    // family mapping — leave it unmapped, do NOT invent one.
  },
  {
    id: "easyfox-knee-high-boots",
    name: "Easyfox Knee High Boots",
    brand: "Easyfox",
    price: 69.05,
    category: "Shoes",
    image: "https://m.media-amazon.com/images/I/61eblW8-XoL._AC_SL1000_.jpg",
    shopUrl: "https://www.amazon.com/dp/B0F8VMRBXG",
    blurb: "Suede knee-high boots with a chunky block heel and side zip.",
    fit: "True to size",
    fabric: "Suede",
    colors: ["Camel"],
    sizes: ["5", "6", "7", "8", "9", "10"],
    rating: 4.4,
    reviews: 454,
    // Rating 4.4★ / 454 reviews was verified on the Amazon DP page per the
    // audit — it is kept.
  },
  {
    id: "dreampairs-cowboy-boots",
    name: "DREAM PAIRS Cowboy Knee High Boots",
    brand: "DREAM PAIRS",
    price: 41.98,
    compareAt: 59.99,
    category: "Shoes",
    image: "https://cdn.apexwalkdreampairs.com/cdn/2269/2025/09/10/DREAM-PAIRS-Womens-Cowboy-Knee-High-Boots-Comfortable-Pull-On-Side-Zipper-Chunky-Heel-Embroidered-Western-Cowgirl-Boots-Retro-Tall-BootBrown-2078567-5995.jpg",
    blurb: "Embroidered western cowboy boots, knee high, pull-on with side zipper, chunky heel and pointed toe.",
    fit: "True to size",
    fabric: "Faux leather",
    colors: ["Brown"],
    sizes: ["5", "6", "7", "8", "9", "10"],
    // NO shopUrl (no verified Amazon DP link). NO rating — the 4.5★/1,497
    // figure came only from search results, not the DP page, so it is dropped
    // per the strict rule.
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export const CATEGORIES: ("All" | Category)[] = ["All", "Tops", "Dresses", "Outerwear", "Bottoms", "Shoes", "Accessories"];

// Sample shopper photos for one-click demo try-ons. Round 19: both are
// now FULL-LENGTH, front-facing, well-lit portraits on a plain background
// (Pexels), replacing the old half-body Unsplash portraits — the studio's
// own guidance asks for "one adult, full-length, facing the camera", and
// the mock composite places garments by height fraction, so a full-length
// photo makes tops/bottoms/shoes land on the right part of the body.
// Viewed directly by the coordinator before choosing.
// Alex: Pexels https://www.pexels.com/photo/8217535/ — man in a white tee,
// black jeans and red sneakers, smiling, front-facing, plain light studio.
// Maya: Pexels https://www.pexels.com/photo/40529589/ — woman in a white
// shirt and black mini skirt, smiling, front-facing, white background.
// Rejected: 7561443 (barefoot, wide framing), 31046827 (arms behind head),
// 32325987 (dark floral dress, angled pose), 13568592 (bare midriff).
export const SAMPLE_PEOPLE = [
  {
    label: "Sample — Alex",
    url: "https://images.pexels.com/photos/8217535/pexels-photo-8217535.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    label: "Sample — Maya",
    url: "https://images.pexels.com/photos/40529589/pexels-photo-40529589.jpeg?auto=compress&cs=tinysrgb&w=900",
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

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

// Pexels look images (round 15): every Pexels photo below was downloaded
// and viewed directly by the coordinator before use; the comment above
// each look records its Pexels page URL and what the photo shows.
// Pexels image URLs follow the stable pattern
// images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg
const px = (id: string) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const LOOKS: Look[] = [
  {
    id: "winter-fur-denim",
    name: "Winter Fur & Denim",
    description: "Faux fur jacket over wide-leg jeans with knee-high boots — the ultimate winter outfit.",
    // Round 15: Pexels https://www.pexels.com/photo/woman-wearing-pink-fleece-coat-2852917/
    // — woman in a pink faux-fur coat over dark blue jeans on a city street:
    // faux fur + denim, the look's two halves. Replaces the old clothes-on-a-rack image.
    image: px("2852917"),
    productIds: ["flygo-faux-fur-cropped-jacket", "wide-leg-jeans", "knee-high-leather-boots"],
  },
  {
    id: "sequin-party-night",
    name: "Sequin Party Night",
    description: "Silver sequin midi dress with block-heel pumps and pearl earrings.",
    // Round 15: Pexels https://www.pexels.com/photo/woman-in-glitter-dress-dancing-in-disco-studio-16550503/
    // — woman in a sequin dress dancing in front of a disco sequin wall, red light:
    // party vibe, sequin dress clearly visible.
    image: px("16550503"),
    productIds: ["silver-sequin-midi-dress", "dreampairs-block-heel-pumps", "pavoi-pearl-drop-earrings"],
  },
  {
    id: "vietnamese-heritage",
    name: "Vietnamese Heritage",
    description: "Traditional áo dài with nón lá — heritage dressing for Tết and celebrations.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/%C3%81o_D%C3%A0i_2014.jpg/960px-%C3%81o_D%C3%A0i_2014.jpg",
    productIds: ["ao-dai-vietnam", "non-la-vietnam"],
  },
  {
    id: "velvet-evening",
    name: "Velvet Evening",
    description: "Emerald velvet maxi dress with knee-high boots — elegant and warm.",
    image: u("photo-1515372039744-b8f02a3ae446"),
    productIds: ["jones-emerald-velvet-maxi-dress", "knee-high-leather-boots"],
  },
  {
    id: "knit-and-metallic",
    name: "Knit & Metallic",
    description: "Chunky wool-cashmere sweater with metallic pleated midi skirt and boots.",
    // Round 15: Pexels https://www.pexels.com/photo/elegant-portrait-of-woman-in-metallic-skirt-31429775/
    // — woman seated wearing a gold metallic pleated midi skirt with a light knit top;
    // the metallic pleated skirt is the photo's subject.
    image: px("31429775"),
    productIds: ["cream-chunky-knit-sweater", "allegra-k-metallic-pleated-midi-skirt", "knee-high-leather-boots"],
  },
  {
    id: "fair-isle-weekend",
    name: "Fair Isle Weekend",
    description: "Fair Isle knit set with wide-leg jeans and leather boots.",
    // Round 15: Pexels https://www.pexels.com/photo/woman-in-cozy-sweater-and-boots-outdoors-31278460/
    // — woman outdoors in a Fair Isle zigzag-pattern knit sweater with tan knee-high boots.
    image: px("31278460"),
    productIds: ["fair-isle-knit-set", "wide-leg-jeans", "knee-high-leather-boots"],
  },
  {
    id: "red-satin-festive",
    name: "Red Satin Festive",
    description: "Red satin midi dress with nude pumps — perfect for Tết celebrations.",
    image: u("photo-1572804013309-59a88b7e92f1"),
    productIds: ["mdu-satin-midi-dress", "dreampairs-block-heel-pumps"],
  },
  {
    id: "gago-tet-style",
    name: "GAGO Tết Style",
    description: "Red áo dài yếm set with trousers for Tết 2027.",
    image: u("photo-1512436991641-6745cdb1723f"),
    productIds: ["gago-ao-dai-yem-set"],
  },
  {
    id: "brown-sequin-glam",
    name: "Brown Sequin Glam",
    description: "Chocolate brown sequin maxi gown with pearl drop earrings.",
    image: u("photo-1595777457583-95e059d581b8"),
    productIds: ["brown-sequin-backless-gown", "pavoi-pearl-drop-earrings"],
  },
  {
    id: "leopard-outerwear",
    name: "Leopard Statement",
    description: "Leopard faux fur coat with faux leather leggings and ankle boots.",
    image: u("photo-1539533018447-63fcce2678e3"),
    productIds: ["omoone-leopard-faux-fur-coat", "santiny-faux-leather-leggings", "knee-high-leather-boots"],
  },
  {
    id: "cream-cashmere-classic",
    name: "Cream Cashmere Classic",
    description: "Cream wool-cashmere sweater with navy striped off-shoulder knit layered over.",
    image: u("photo-1434389677669-e08b4cac3105"),
    productIds: ["cream-chunky-knit-sweater", "navy-off-shoulder-striped-sweater"],
  },
  {
    id: "suede-and-denim",
    name: "Suede & Denim",
    description: "Cognac suede barn jacket over wide-leg jeans.",
    image: u("photo-1503342217505-b0a15ec3261c"),
    productIds: ["brown-suede-barn-jacket", "wide-leg-jeans"],
  },
  {
    id: "sequin-mini-party",
    name: "Sequin Mini Party",
    description: "Periwinkle sequin minidress with nude pumps.",
    image: u("photo-1566206054681-76c85c8e0d72"),
    productIds: ["blondie-nites-sequin-minidress", "dreampairs-block-heel-pumps"],
  },
  // --- Round 14B additions (5 new looks) ---
  {
    id: "polka-dot-date-night",
    name: "Polka Dot Date Night",
    description: "Polka dot halter midi dress with camel suede knee-high boots.",
    // Round 15: Pexels https://www.pexels.com/photo/woman-wearing-retro-dress-outside-cafe-12282639/
    // — woman in a NAVY polka-dot midi dress with white dots, retro styling, outside a café;
    // matches the Zara navy polka-dot dress.
    image: px("12282639"),
    productIds: ["zara-polka-dot-halter-midi-dress", "easyfox-knee-high-boots"],
  },
  {
    id: "sherpa-denim-weekend",
    name: "Sherpa & Denim Weekend",
    description: "Sherpa fleece vest over bootcut jeans with embroidered cowboy boots.",
    // Round 16: Pexels https://www.pexels.com/photo/6895759/
    // — woman in a LIGHT GREY fuzzy sherpa fleece vest (full zip, patch
    // pockets) over a black top, outdoors in winter; the vest reads as
    // sherpa fleece, not leather, and matches the LOMON vest's Light Grey
    // colour. Viewed directly by the coordinator before choosing.
    image: px("6895759"),
    productIds: ["lomon-sherpa-fleece-vest", "amazon-essentials-bootcut-jeans", "dreampairs-cowboy-boots"],
  },
  {
    id: "satin-midi-knit",
    name: "Satin Midi & Knit",
    description: "Cream satin midi skirt with chunky knit sweater and knee-high leather boots.",
    // Round 17: Pexels https://www.pexels.com/photo/26831927/
    // — woman in a CREAM/white ribbed knit sweater with a satin skirt
    // (clear satin sheen) on a staircase, by Esra Saltürk. The KNIT —
    // half the look's name — is finally in frame, and it matches the
    // catalogue cream knit. CAVEAT (trade-off, recorded honestly): the
    // skirt in this photo is GREEN/teal satin, not the catalogue cream
    // — the round-16 photo (28214403) had the skirt colour right but
    // showed no knit at all (black top + silver flats). No boots are
    // in frame here either; the skirt reads midi-to-long behind the
    // railing. No white/cream-satin + knit photo was found among the
    // viewed candidates (28214402 is the same shoot as 28214403;
    // 20337359 is a satin pyjama set, not a skirt; 7760231 is a
    // faceless close-up). The description still lists the look's
    // products.
    // Round 18: 3 MORE candidates viewed directly — 29815835 (white
    // cable-knit + white/black STUDDED mini, not satin, not midi),
    // 9814503 (beige cable-knit polo + BROWN pleated skirt, head
    // cropped, no full outfit), 19097370 (black-and-white, white ribbed
    // knit + BLACK midi skirt, not cream satin). None beats 26831927 —
    // photo KEPT, caveat stands.
    image: px("26831927"),
    productIds: ["btfbm-satin-midi-skirt", "cream-chunky-knit-sweater", "knee-high-leather-boots"],
  },
  {
    id: "silver-sequin-soiree",
    name: "Silver Sequin Soirée",
    description: "Silver sequin slip dress with block-heel pumps and pearl drop earrings.",
    // Round 15: Pexels https://www.pexels.com/photo/woman-sitting-on-edge-of-bed-3394252/
    // — woman in a SILVER sequin dress with black heeled shoes, sitting at a party;
    // silver sequin clearly visible.
    image: px("3394252"),
    productIds: ["zara-sequin-midi-dress", "dreampairs-block-heel-pumps", "pavoi-pearl-drop-earrings"],
  },
  {
    id: "suede-mini-knit",
    name: "Suede Mini & Knit",
    description: "Burnt orange suede mini skirt with cream chunky knit sweater and knee-high leather boots.",
    // Round 16: Pexels https://www.pexels.com/photo/woman-in-v-neckline-sweatshirt-and-skirt-21367282/
    // — studio shot of a rust/burnt-orange SUEDE mini skirt with a lace-up
    // side and a white V-neck top; the skirt is visibly matte suede (soft
    // nap, no leather shine) and its colour matches the catalogue's Burnt
    // Orange. Pexels itself captions the photo "suede skirt". CAVEAT: the
    // top in frame is a white V-neck, not the cream knit, and no boots are
    // visible — the description still lists the look's products.
    // Round 18: 3 MORE candidates viewed directly — 16171068 (black-and-
    // white, BLACK mini skirt + leather jacket, no knit), 32498771 (brown
    // LEATHER mini, shiny — the exact defect round 16 fixed; black top,
    // black knee-high boots), 24345871 (navy vest + striped shirt + BEIGE
    // pleated mini, tan work boots, not suede, not rust). None beats
    // 21367282 — photo KEPT, caveat stands.
    image: px("21367282"),
    productIds: ["kate-kasin-suede-mini-skirt", "cream-chunky-knit-sweater", "knee-high-leather-boots"],
  },
];

export function lookTotal(look: Look): number {
  return look.productIds.reduce((sum, id) => sum + (getProduct(id)?.price ?? 0), 0);
}

/* ------------------------------------------------------------------ */
/* Merchandising helpers (derived from the catalogue — no extra data) */
/* ------------------------------------------------------------------ */

/** Approximate swatch colour for a colour name (used for colour dots). */
const COLOR_HEX: Record<string, string> = {
  Ivory: "#f2ede3",
  Cream: "#f3ead8",
  White: "#ffffff",
  Black: "#1c1917",
  Espresso: "#3b2a20",
  Blush: "#eec9c0",
  Silver: "#c9ccd1",
  Champagne: "#e8d5a4",
  "Rose Gold": "#e0a899",
  Scarlet: "#b3122e",
  Burgundy: "#6d1a2d",
  Navy: "#1e2a4a",
  "Royal Purple": "#5b2a86",
  Purple: "#6b3fa0",
  Brown: "#6b4a2f",
  Chocolate: "#4a2f1d",
  Camel: "#c19a6b",
  Gold: "#d4af37",
  Pink: "#f2a7b8",
  Red: "#c1272d",
  "Wine Red": "#722f37",
  Blue: "#3b6ea5",
  "Light Blue": "#a8c6e8",
  Grey: "#9a9a9a",
  Gray: "#9a9a9a",
  Heather: "#8a8d94",
  Green: "#3d5a45",
  Teal: "#2a6b6b",
  Beige: "#d8cbb0",
  Tan: "#c69a6b",
  "Dark Indigo": "#2c3a5e",
  Indigo: "#3b4a7a",
  "Light Wash": "#8fa8c8",
  Leopard: "#a97c50",
  Periwinkle: "#8a9bd6",
};

export function colorHex(name: string): string {
  return COLOR_HEX[name] ?? "#c9b8a3";
}

/** Occasions a product suits, derived from category + name keywords. */
export type Occasion = "Party" | "Work" | "Weekend" | "Cozy Winter" | "Date Night";

export const OCCASIONS: { id: Occasion; label: string; blurb: string; image: string }[] = [
  {
    id: "Party",
    label: "Party",
    blurb: "Sequin, velvet & satin — made for the night.",
    image: "https://mediahub.karenmillen.com/bkk21041_silver_xl",
  },
  {
    id: "Work",
    label: "Work",
    blurb: "Tailored lines that mean business.",
    image: "https://img.joomcdn.net/88eafb19449a293740ca2d61ce2359cb08328849_original.jpeg",
  },
  {
    id: "Weekend",
    label: "Weekend",
    blurb: "Denim, tees & easy layers.",
    image: "https://dtcralphlauren.scene7.com/is/image/PoloGSI/s7-AI290P08708001_alternate10?$rl_4x5_pdp$",
  },
  {
    id: "Cozy Winter",
    label: "Cozy Winter",
    blurb: "Faux fur, knits & long coats.",
    image: "https://mediahub.prettylittlething.com/cnr1907_chocolate%20brown_xl?qlt=70&w=549&ssz=true&dpr=1",
  },
  {
    id: "Date Night",
    label: "Date Night",
    blurb: "Slip dresses, satin & soft knits.",
    image: "https://www.12thtribe.com/cdn/shop/files/JonesEmeraldVelvetLurexMaxiDress-1.jpg?v=1730155408&width=1200",
  },
];

export function occasionsFor(p: Product): Occasion[] {
  const hay = `${p.name} ${p.blurb} ${p.category} ${p.fabric}`.toLowerCase();
  const out = new Set<Occasion>();
  if (
    /sequin|velvet|satin|slip|bodycon|gown|party|glam|champagne|rose gold/.test(hay) ||
    (p.category === "Dresses" && /maxi|midi|mini/.test(hay))
  )
    out.add("Party");
  if (/straight|tailored|trouser|tuck|blazer|office|work/.test(hay) || p.category === "Bottoms")
    out.add("Work");
  if (/jeans|tee|hoodie|cardigan|bomber|graphic|casual|weekend|denim|cargo/.test(hay)) out.add("Weekend");
  if (
    /faux fur|knit|turtleneck|puffer|coat|cape|cable|henley|fleece|shearling|suede|winter|chunky/.test(hay) ||
    p.category === "Outerwear"
  )
    out.add("Cozy Winter");
  if (/slip|satin|velvet|bodycon|off-shoulder|date/.test(hay)) out.add("Date Night");
  if (out.size === 0) out.add("Weekend");
  return [...out];
}

/** Occasions a look suits — union of occasionsFor() over its member products, in OCCASIONS order. */
export function lookOccasions(look: Look): Occasion[] {
  const seen = new Set<Occasion>();
  for (const pid of look.productIds) {
    const p = getProduct(pid);
    if (!p) continue;
    for (const occ of occasionsFor(p)) {
      seen.add(occ);
    }
  }
  return OCCASIONS.map((o) => o.id).filter((occ) => seen.has(occ));
}

/** Looks that contain this product. */
export function looksContaining(productId: string): Look[] {
  return LOOKS.filter((l) => l.productIds.includes(productId));
}

/**
 * "Complete the look" — complementary pieces for a product page: first the
 * other pieces of every look this product appears in (genuinely styled
 * together, usually cross-category), then same-category items to fill up.
 */
export function complementaryFor(product: Product, n = 3): Product[] {
  const seen = new Set<string>([product.id]);
  const out: Product[] = [];
  for (const look of looksContaining(product.id)) {
    for (const pid of look.productIds) {
      if (seen.has(pid)) continue;
      const p = getProduct(pid);
      if (!p) continue;
      seen.add(pid);
      out.push(p);
    }
  }
  if (out.length < n) {
    for (const p of PRODUCTS) {
      if (out.length >= n) break;
      if (seen.has(p.id) || p.category !== product.category) continue;
      seen.add(p.id);
      out.push(p);
    }
  }
  if (out.length < n) {
    for (const p of PRODUCTS) {
      if (out.length >= n) break;
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      out.push(p);
    }
  }
  return out.slice(0, n);
}

/** Top-rated products (rating, then review count) — for "Featured". */
export function topRated(n = 4): Product[] {
  return [...PRODUCTS]
    .filter((p) => p.rating !== undefined)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, n);
}

export const TRENDING: { id: string; reviews: string }[] = [
  { id: "omoone-leopard-faux-fur-coat", reviews: "1.1K" },
  { id: "yimoon-faux-fur-lapel-jacket", reviews: "450+" },
  { id: "madden-nyc-faux-fur-jacket", reviews: "150+" },
  { id: "jones-emerald-velvet-maxi-dress", reviews: "17+" },
];

/* ------------------------------------------------------------------ */
/* Fit feedback + sample reviews (demo data, derived from the product) */
/* ------------------------------------------------------------------ */

/** Deterministic hash of a string — keeps demo content stable per product. */
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export interface FitDistribution {
  label: string;
  pct: number;
}

export interface RatingDistribution {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  pct: number;
}

/** Largest-remainder apportionment so rounded integers always sum to `targetTotal`. */
function apportion(shares: number[], targetTotal: number): number[] {
  const sumShares = shares.reduce((a, b) => a + b, 0) || 1;
  const exact = shares.map((s) => (s / sumShares) * targetTotal);
  const floors = exact.map((x) => Math.floor(x));
  const rem = targetTotal - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, idx) => ({ idx, frac: x - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);
  for (let k = 0; k < rem; k++) {
    floors[order[k].idx] += 1;
  }
  return floors;
}

/** Deterministic 5★→1★ breakdown derived from `product.rating` and `product.reviews` (pct sum = 100%). */
export function ratingDistribution(p: Product): RatingDistribution[] {
  if (p.rating === undefined || p.reviews === undefined) {
    return [
      { stars: 5, count: 0, pct: 0 },
      { stars: 4, count: 0, pct: 0 },
      { stars: 3, count: 0, pct: 0 },
      { stars: 2, count: 0, pct: 0 },
      { stars: 1, count: 0, pct: 0 },
    ];
  }
  const totalReviews = Math.max(1, Math.round(p.reviews));
  const deficit = Math.min(2, Math.max(0.05, 5 - p.rating));
  const seed = Math.abs(
    Math.imul(Math.round(p.rating * 100), 2654435761) ^ Math.imul(totalReviews, 1597334677),
  );
  const nudge = ((seed % 5) - 2) * 0.015 * deficit;

  const w1 = (0.12 * deficit) / 4;
  const w2 = (0.12 * deficit) / 3;
  const w3 = Math.max(0.005, (0.22 * deficit) / 2 - nudge / 2);
  const w4 = Math.max(0.01, 0.54 * deficit + nudge);
  const w5 = Math.max(0.5, 1 - (w4 + w3 + w2 + w1));

  const counts = apportion([w5, w4, w3, w2, w1], totalReviews);
  if (totalReviews >= 50 && p.rating < 5 && counts[4] === 0 && counts[0] > 1) {
    counts[0] -= 1;
    counts[4] = 1;
  }
  const pcts = apportion(counts, 100);
  const starLevels: (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];
  return starLevels.map((stars, i) => ({
    stars,
    count: counts[i],
    pct: pcts[i],
  }));
}

/** 5-point fit consensus, centred on the product's own fit label. */
export function fitFeedback(p: Product): FitDistribution[] {
  const base: Record<string, number[]> = {
    "True to size": [6, 14, 68, 9, 3],
    "Runs slim — size up": [22, 34, 34, 7, 3],
    "Runs roomy — size down": [2, 6, 34, 36, 22],
    "Relaxed fit": [3, 8, 44, 32, 13],
  };
  const seed = hashStr(p.id);
  const raw = (base[p.fit] ?? base["True to size"]).map((v, i) => Math.max(1, v + ((seed >> (i * 3)) % 5) - 2));
  const total = raw.reduce((a, b) => a + b, 0);
  const labels = ["Runs small", "Slightly snug", "True to size", "Slightly loose", "Runs large"];
  return labels.map((label, i) => ({ label, pct: Math.round((raw[i] / total) * 100) }));
}

const REVIEW_NAMES = [
  "Maya R.", "Sofia L.", "Hannah K.", "Priya S.", "Emma T.", "Linh N.", "Chloe D.", "Amara O.",
  "Grace W.", "Nora B.", "Ivy C.", "Zoe M.",
];

const REVIEW_TEXTS = [
  "Tried it on first with the AI fitting room and the fit on screen matched what arrived — {fitNote} The {fabricWord} feels nicer than the price suggests.",
  "Bought this after trying it on here. Colour is exactly as shown, and the {fabricWord} drapes really well. Would buy again.",
  "The try-on sold it to me. {fitNote} Wore it twice already and got compliments both times.",
  "Good quality for the price. The {fabricWord} is soft and it holds its shape after a wash. Sizing was spot on for me.",
  "Love the cut — {fitNote} The photos don't do it justice, it looks better on than on the hanger.",
  "Ordered my usual size and it fits as expected. The {fabricWord} feels premium and the stitching is clean.",
  "Tried three sizes in the fitting room before deciding. {fitNote} Really happy with how it turned out.",
  "Beautiful piece. The colour is rich in person and the {fabricWord} is comfortable all day. Runs as described.",
];

export interface SampleReview {
  name: string;
  rating: number;
  text: string;
  fit: string;
  context: string;
  helpful: number;
}

const REVIEW_HEIGHTS = ["5'4\"", "5'5\"", "5'6\"", "5'7\"", "5'8\""];

/** Six deterministic sample reviews per product (demo catalogue data). */
export function sampleReviews(p: Product): SampleReview[] {
  if (p.rating === undefined || p.reviews === undefined) {
    return [];
  }
  const seed = hashStr(p.id);
  const fabricWord = p.fabric.split(",")[0].toLowerCase();
  const fitNote =
    p.fit === "Runs slim — size up"
      ? "It runs a touch slim, so I went one size up as suggested."
      : p.fit === "Runs roomy — size down"
        ? "It runs a little roomy, so I sized down as suggested."
        : p.fit === "Relaxed fit"
          ? "Relaxed cut, exactly as described — easy and comfortable."
          : "True to size, no surprises.";
  const ratingPattern =
    p.rating >= 4.8
      ? [5, 5, 4, 5, 5, 5]
      : p.rating >= 4.7
        ? [5, 4, 5, 5, 4, 5]
        : p.rating >= 4.6
          ? [5, 4, 5, 4, 5, 5]
          : [5, 4, 4, 5, 4, 4];

  const usedNames = new Set<string>();
  const usedTexts = new Set<number>();
  const out: SampleReview[] = [];
  for (let i = 0; i < 6; i++) {
    const s = seed + i * 7919;

    let nameIdx = (seed + i * 5) % REVIEW_NAMES.length;
    while (usedNames.has(REVIEW_NAMES[nameIdx])) {
      nameIdx = (nameIdx + 1) % REVIEW_NAMES.length;
    }
    const name = REVIEW_NAMES[nameIdx];
    usedNames.add(name);

    let textIdx = ((seed >> 4) + i * 3) % REVIEW_TEXTS.length;
    while (usedTexts.has(textIdx)) {
      textIdx = (textIdx + 1) % REVIEW_TEXTS.length;
    }
    usedTexts.add(textIdx);

    const rating = ratingPattern[i];
    const text = REVIEW_TEXTS[textIdx]
      .replace("{fabricWord}", fabricWord)
      .replace("{fitNote}", fitNote);
    const usualIdx = (s >> 7) % p.sizes.length;
    const usual = p.sizes[usualIdx];
    const shift = p.fit === "Runs slim — size up" ? 1 : p.fit === "Runs roomy — size down" ? -1 : 0;
    const worn = p.sizes[Math.min(p.sizes.length - 1, Math.max(0, usualIdx + shift))] ?? usual;
    const height = REVIEW_HEIGHTS[(s >> 9) % REVIEW_HEIGHTS.length];
    const helpful = 2 + ((s >> 11) % 13);
    out.push({
      name,
      rating,
      text,
      fit: p.fit,
      context: `${height} · usually ${usual} · wore ${worn}`,
      helpful,
    });
  }
  return out;
}
