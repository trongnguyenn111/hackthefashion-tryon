// Sample catalogue for the demo store "VELVET & THREAD".
// Refreshed Dec 2026 for winter / holiday-season trends (LTK Dec 2026,
// Style Pulse, Accio sales data): faux fur (+390% searches), scarlet velvet
// party dressing, royal purple knits (+151%), elevated puffers ($1.2M top
// seller), knee-high boots.
// Second refresh Dec 5, 2026 from TikTok + YouTube trends: silver sequin
// midi dress (TikTok's most-shared Christmas party look; ELLE/Zara ZW
// Collection), black leather moto jacket (YouTube Savana + SNITCH winter
// hauls; TikTok "Welcome to Decemberrrr" runway), camel wide-leg trousers
// (InStyle: wide-leg "still reigning supreme"; Stylara YouTube "trousers
// tucked into boots"; Korea Herald "boot tuck" revival). White tee + slim
// jeans kept as the base of TikTok's #1 format "Wearing vs Styling"
// (626M views, Dec 4 2026).
// Garment photos are public direct HTTPS JPEGs (< 4 MB, no redirect), which
// the Clothsy API accepts directly as garmentImageUrl. Most are Unsplash;
// the trend items use verified stable retail-CDN originals (Unsplash
// search was unreachable from this environment) — each was downloaded and
// visually confirmed to show the exact garment.
// New-image sources (Dec 5): sequin dress = Karen Millen CDN
// (mediahub.karenmillen.com); leather jacket = Renna Fashion (Shopify);
// wide-leg trousers = Saint and Sofia (Shopify).
// Third refresh Dec 5, 2026 — Vietnamese heritage + TikTok flat-lay trends:
// ao dai = Wikimedia Commons ("Áo Dài 2014", woman in purple ao dai +
// non la, Hue — full-length, no watermark); non la = Shopee CDN
// (down-vn.img.susercontent.com, single plain palm-leaf hat, white bg);
// chunky knit sweater = Ralph Lauren Scene7 CDN; wide-leg jeans = Gap CDN;
// brown flared pants = Clue (Shopify); graphic long-sleeve tee = Lewkin
// (Shopify). Each new image was downloaded and visually confirmed to show
// the exact garment before being added.
// Fourth refresh Dec 5, 2026 — TikTok deep-scan expansion (42 hot items,
// 22 added, 18 -> 40 products): cream funnel-neck coat = John Lewis CDN;
// cream faux-fur cape = Snowflake Canada (Shopify); pink faux fur =
// Factcool; leopard faux fur = Chicme (Shopify); brown oversized leather
// = Etsy CDN; brown suede barn jacket = Mint Velvet; black silk bomber =
// Shopify CDN; black shearling aviator = Jackets Kingdom (Shopify); red
// turtleneck = Joom; blue striped oversize knit = MyShopLine; heather
// henley = Nordstrom; navy off-shoulder striped knit = Mooyius (Shopify);
// grey cardigan = 89th and Madison; grey oversize knit = DSM (Trendyol
// CDN); cream cable-knit turtleneck = JZ File Server; black straight
// trousers = Nordstrom; dark indigo wide-leg jeans = Hire Street UK
// (Shopify); straight-leg jeans = Phia proxy of a retail product photo;
// cargo jeans = Gap CDN; periwinkle sequin mini = Nordstrom; brown
// sequin backless gown = PrettyLittleThing; black bodycon midi =
// PrettyLittleThing. Each image was downloaded and visually confirmed to
// show the exact garment before being added. (One bodycon candidate was
// rejected for a suggestive pose; the PLT studio shot was used instead.)
// Prices are in USD. Nothing here is a real listing — demo data only.

export type Category = "Tops" | "Dresses" | "Outerwear" | "Bottoms" | "Shoes" | "Accessories";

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
    id: "silver-sequin-midi-dress",
    name: "Silver Sequin Midi Dress",
    price: 95,
    compareAt: 130,
    category: "Dresses",
    image: "https://mediahub.karenmillen.com/bkk21041_silver_xl",
    blurb:
      "Head-to-toe silver sequins on a sleeveless V-neck midi. The Christmas party dress that needs almost no styling — TikTok's most-shared party look of the season.",
    fit: "True to size",
    fabric: "All-over sequins, fully lined",
    colors: ["Silver", "Champagne", "Rose Gold"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 231,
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
    id: "black-leather-moto-jacket",
    name: "Black Leather Moto Jacket",
    price: 109,
    compareAt: 149,
    category: "Outerwear",
    image:
      "https://rennafashion.com/cdn/shop/files/3_b09483b1-eab5-4c68-b371-119f8de69097.jpg?v=1711486029&width=1426",
    blurb:
      "Classic black leather moto jacket with an asymmetric zip and snap lapels. The haul favourite — the layer every TikTok and YouTube winter outfit starts with.",
    fit: "True to size",
    fabric: "Genuine lambskin leather, quilted lining",
    colors: ["Black", "Espresso", "Burgundy"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 287,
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
    id: "camel-wide-leg-trousers",
    name: "Camel Wide-Leg Trousers",
    price: 69,
    compareAt: 95,
    category: "Bottoms",
    image:
      "https://saintandsofia.com/cdn/shop/files/argent-wide-leg-pant-camel-women-s-pants-saint-sofia-us-1232274706.jpg?v=1776081970&width=1500",
    blurb:
      "High-waisted, wide-leg trousers in warm camel with a pressed front crease. The silhouette of the season — let the hem fall clean over knee-high boots.",
    fit: "True to size",
    fabric: "Wool-blend crepe, fully lined",
    colors: ["Camel", "Black", "Ivory"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.7,
    reviews: 176,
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
  {
    id: "ao-dai-vietnam",
    name: "Vietnamese Áo Dài",
    price: 99,
    compareAt: 129,
    category: "Dresses",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/%C3%81o_D%C3%A0i_2014.jpg/960px-%C3%81o_D%C3%A0i_2014.jpg",
    blurb:
      "Vietnam's national dress — a long silk tunic with a mandarin collar and side slits, worn over flowing white trousers. Graceful, hand-finished and timeless: the silhouette of Huế, made for Tết, weddings and every proud occasion.",
    fit: "True to size",
    fabric: "Silk-blend crepe, fully lined; matching trousers included",
    colors: ["Royal Purple", "White", "Scarlet", "Emerald"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 96,
    badge: "Vietnamese Heritage",
  },
  {
    id: "non-la-vietnam",
    name: "Nón Lá Việt Nam",
    price: 24,
    compareAt: 32,
    category: "Accessories",
    image: "https://down-vn.img.susercontent.com/file/463a62ee0bee02c000a5a46f2c56abd1@resize_w2048_nl",
    blurb:
      "The iconic Vietnamese conical hat, hand-woven from palm leaves over a bamboo frame. Sun shade, rain shield and national symbol in one — the finishing touch to any áo dài.",
    fit: "True to size",
    fabric: "Hand-woven palm leaf, bamboo frame, cotton chin strap",
    colors: ["Natural Palm", "Painted Lotus"],
    sizes: ["One size"],
    rating: 4.8,
    reviews: 74,
    badge: "Vietnamese Heritage",
  },
  {
    id: "cream-chunky-knit-sweater",
    name: "Cream Chunky Knit Sweater",
    price: 72,
    compareAt: 95,
    category: "Tops",
    image:
      "https://dtcralphlauren.scene7.com/is/image/PoloGSI/s7-AI290P08708001_alternate10?$rl_4x5_pdp$",
    blurb:
      "Thick cable-knit crewneck in soft cream — the knit TikTok can't stop wearing. 100% cotton, cosy without the itch; the layer that makes jeans and wide-leg trousers look styled.",
    fit: "Relaxed fit",
    fabric: "100% cotton cable knit",
    colors: ["Cream", "Oat", "Ecru"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 187,
    badge: "Trending",
  },
  {
    id: "wide-leg-jeans",
    name: "Wide-Leg Jeans",
    price: 74,
    compareAt: 98,
    category: "Bottoms",
    image: "https://www.gap.com/webcontent/0057/332/932/cn57332932.jpg",
    blurb:
      "High-rise, light-wash wide-leg jeans — the flat-lay favourite from TikTok's outfit grids. Clean hem, easy drape, legs for days.",
    fit: "True to size",
    fabric: "100% cotton rigid denim, light wash",
    colors: ["Light Wash", "Mid Wash"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.8,
    reviews: 203,
    badge: "Trending",
  },
  {
    id: "brown-flared-pants",
    name: "Brown Flared Pants",
    price: 64,
    compareAt: 85,
    category: "Bottoms",
    image:
      "https://clue.eg/cdn/shop/files/FD7A1044.jpg?crop=region&crop_height=2388&crop_left=0&crop_top=5&crop_width=1600&v=1770636539&width=1600",
    blurb:
      "Chocolate-brown flared trousers with a front seam and a soft kick from the knee. The 70s shape TikTok's Outfit 3 made new again.",
    fit: "True to size",
    fabric: "Soft ponte crepe, stretch waist",
    colors: ["Chocolate", "Espresso"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.7,
    reviews: 128,
  },
  {
    id: "white-graphic-long-sleeve-tee",
    name: "White Graphic Long-Sleeve Tee",
    price: 44,
    compareAt: 58,
    category: "Tops",
    image:
      "https://eu.lewkin.com/cdn/shop/files/d003_White_6d082206-36b0-41d0-878e-2432ee74d9a0.jpg?crop=center&height=580&v=1725240440&width=430",
    blurb:
      "White long-sleeve tee with a black-and-white comic graphic — the layer TikTok's Outfit 2 builds on. Soft cotton, slightly boxy, endlessly pairable.",
    fit: "Relaxed fit",
    fabric: "100% combed cotton jersey",
    colors: ["White"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 156,
    badge: "Trending",
  },
  // --- Fourth refresh: TikTok deep-scan expansion (18 -> 40 products) ---
  {
    id: "cream-funnel-neck-long-coat",
    name: "Cream Funnel-Neck Long Coat",
    price: 189,
    compareAt: 249,
    category: "Outerwear",
    image:
      "https://media.johnlewiscontent.com/i/JohnLewis/009228692?fmt=auto&$background-off-white$",
    blurb:
      "Floor-sweeping cream wool coat with a high funnel neck and double-breasted buttons — TikTok's most-liked coat of the season (526K likes). Quiet luxury, worn long.",
    fit: "True to size",
    fabric: "Wool-blend herringbone, full lining",
    colors: ["Cream", "Ivory"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 214,
    badge: "Trending",
  },
  {
    id: "cream-faux-fur-cape",
    name: "Cream Faux-Fur Cape",
    price: 149,
    compareAt: 199,
    category: "Outerwear",
    image:
      "https://snowflakecanada.com/cdn/shop/products/wht-8_099f72cc-69bf-4ea7-a940-5859e32d7637_1024x1024.jpg?v=1615592930",
    blurb:
      "The single hottest item on TikTok this winter (806.8K likes) — a cream faux-fur cape with a plush trimmed collar and hem. Drapes over anything, turns heads everywhere.",
    fit: "Relaxed fit",
    fabric: "Plush faux fur, satin lining",
    colors: ["Cream", "White"],
    sizes: ["One size"],
    rating: 4.9,
    reviews: 342,
    badge: "Trending",
  },
  {
    id: "pink-faux-fur-jacket",
    name: "Pink Faux-Fur Jacket",
    price: 129,
    compareAt: 169,
    category: "Outerwear",
    image: "https://i.factcool.com/catalog/products/11/5b/b1/11-5b-b146f79e2_org_zoom.jpg",
    blurb:
      "Hot-pink faux fur with a long shaggy pile — the dopamine-dressing jacket TikTok keeps reposting. Loud in the best way, soft to the touch.",
    fit: "Relaxed fit",
    fabric: "Long-pile faux fur, satin lining",
    colors: ["Hot Pink", "Blush"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 156,
    badge: "Trending",
  },
  {
    id: "leopard-faux-fur-jacket",
    name: "Leopard Faux-Fur Jacket",
    price: 139,
    compareAt: 179,
    category: "Outerwear",
    image:
      "https://www.chicme.com/cdn/shop/files/1x7f4H9n0S2R6L6b6G7I8Y4j9I.jpg?v=1764320566&width=713",
    blurb:
      "Leopard-print faux fur with a wide shawl collar — animal print is back on every feed, and this is the jacket the trend was made for.",
    fit: "True to size",
    fabric: "Printed faux fur, satin lining",
    colors: ["Leopard Brown", "Leopard Grey"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 178,
    badge: "Trending",
  },
  {
    id: "brown-oversized-leather-jacket",
    name: "Brown Oversized Leather Jacket",
    price: 159,
    compareAt: 209,
    category: "Outerwear",
    image:
      "https://i.etsystatic.com/37523930/c/1140/1140/0/35/il/b578ea/7569404313/il_600x600.7569404313_58zt.jpg",
    blurb:
      "Oversized dark-brown leather bomber with dropped shoulders and a worn-in finish — 242K likes of vintage attitude, softer than the black moto and twice as easy to style.",
    fit: "Relaxed fit",
    fabric: "Full-grain leather, quilted lining",
    colors: ["Dark Brown", "Cognac"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 267,
    badge: "Trending",
  },
  {
    id: "brown-suede-barn-jacket",
    name: "Brown Suede Barn Jacket",
    price: 149,
    compareAt: 189,
    category: "Outerwear",
    image:
      "https://mintvelvet.com/cdn/shop/files/cognac-suede-barn-jacket_021040285_1_202601301209.jpg?v=1769774948&width=996",
    blurb:
      "Cognac suede barn jacket with a dark leather collar and patch pockets — the quiet-luxury layer of the season. Suede's soft matte finish makes everything underneath look expensive.",
    fit: "True to size",
    fabric: "Goat suede, leather collar",
    colors: ["Cognac", "Tan"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 143,
  },
  {
    id: "black-silk-bomber-jacket",
    name: "Black Silk Bomber Jacket",
    price: 119,
    compareAt: 159,
    category: "Outerwear",
    image:
      "https://cdn.shopify.com/s/files/1/0603/7241/8744/files/BD047B25-71DA-4A1E-8B0C-9FAD5BEBFEA5.jpg?v=1724239724",
    blurb:
      "Vintage-style black silk bomber with ribbed collar, cuffs and hem — the sheen of silk, the ease of a bomber. Dresses jeans up without trying.",
    fit: "Relaxed fit",
    fabric: "Silk-blend satin, ribbed trims",
    colors: ["Black", "Forest"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 98,
  },
  {
    id: "black-shearling-aviator-jacket",
    name: "Black Shearling Aviator Jacket",
    price: 179,
    compareAt: 229,
    category: "Outerwear",
    image:
      "https://jacketskingdom.com/cdn/shop/files/womens-black-aviator-shearling-jacket.jpg?v=1692266175&width=1946",
    blurb:
      "Black leather aviator lined and trimmed in cream shearling — the warmest jacket in the shop, with the white fur collar TikTok keeps zooming in on.",
    fit: "True to size",
    fabric: "Leather with shearling trim, quilted lining",
    colors: ["Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 167,
    badge: "Trending",
  },
  {
    id: "red-turtleneck-sweater",
    name: "Red Turtleneck Sweater",
    price: 59,
    compareAt: 79,
    category: "Tops",
    image: "https://img.joomcdn.net/88eafb19449a293740ca2d61ce2359cb08328849_original.jpeg",
    blurb:
      "Vibrant red turtleneck in a fine, soft knit — the festive pop of colour every winter wardrobe needs. Pairs with black trousers, denim, or under any coat in the shop.",
    fit: "True to size",
    fabric: "Fine-gauge knit, soft hand-feel",
    colors: ["Scarlet", "Cherry"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 189,
    badge: "Trending",
  },
  {
    id: "blue-striped-oversize-sweater",
    name: "Blue Striped Oversize Sweater",
    price: 68,
    compareAt: 89,
    category: "Tops",
    image:
      "https://img-va.myshopline.com/image/store/2003217285/1669193011410/59dad9d2f359436f907641670cdd9f8b_1800x.jpg?w=800&h=1000&q=80",
    blurb:
      "Oversized blue-and-white striped knit with a chunky rib — the nautical stripe, blown up to blanket size. TikTok's cosiest layering piece.",
    fit: "Relaxed fit",
    fabric: "Chunky rib knit, soft acrylic blend",
    colors: ["Ocean Blue", "Navy"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 134,
    badge: "Trending",
  },
  {
    id: "heather-henley-knit-sweater",
    name: "Heather Henley Knit Sweater",
    price: 64,
    compareAt: 84,
    category: "Tops",
    image: "https://n.nordstrommedia.com/it/405dc366-462b-482c-a893-ee41012498dd.jpeg",
    blurb:
      "Heather-brown henley knit with a V-neck button placket and soft bell sleeves — the cable-knit henley TikTok's knit roundups keep featuring. Quiet, warm, endlessly wearable.",
    fit: "True to size",
    fabric: "Ribbed knit, wool-blend",
    colors: ["Heather Brown", "Oat"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 121,
  },
  {
    id: "navy-off-shoulder-striped-sweater",
    name: "Navy Off-Shoulder Striped Sweater",
    price: 66,
    compareAt: 88,
    category: "Tops",
    image:
      "https://mooyius.com/cdn/shop/files/1787742936.6475.38a1cee1fe58b1f417320ec7385ff8a4.jpg?v=1787743300&width=1200",
    blurb:
      "Navy-and-white striped knit that slips off one shoulder — 89.5K likes of effortless Parisian energy. The party knit that still feels like a sweater.",
    fit: "True to size",
    fabric: "Fine stripe knit, soft stretch",
    colors: ["Navy / White"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 176,
    badge: "Trending",
  },
  {
    id: "grey-open-cardigan",
    name: "Grey Open Cardigan",
    price: 69,
    compareAt: 92,
    category: "Tops",
    image:
      "https://89thandmadison.com/cdn/shop/files/BY2CD1017MA_LIGHTHEATHERGREY_2.jpg?v=1723686489&width=2400",
    blurb:
      "Light-grey open cardigan with a fine ribbed texture — the layer that finishes every outfit without stealing the show. Throw it on, look put together.",
    fit: "Relaxed fit",
    fabric: "Fine rib knit, light heather grey",
    colors: ["Light Grey", "Charcoal"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 112,
  },
  {
    id: "grey-oversize-sweater",
    name: "Grey Oversize Sweater",
    price: 62,
    compareAt: 82,
    category: "Tops",
    image:
      "https://cdn.dsmcdn.com/mnresize/400/-/ty1748/prod/QC_PREP/20250910/12/06157b39-c68e-321e-81a6-e5cdc7286b14/1_org_zoom.jpg",
    blurb:
      "Oversized grey crewneck in a soft, brushed knit — TikTok's grey-knit-plus-white-socks-plus-boots look starts here. The sweater equivalent of a hug.",
    fit: "Relaxed fit",
    fabric: "Brushed knit, soft acrylic blend",
    colors: ["Grey", "Slate"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 145,
  },
  {
    id: "cream-cable-knit-turtleneck",
    name: "Cream Cable-Knit Turtleneck",
    price: 74,
    compareAt: 98,
    category: "Tops",
    image: "https://img.jzfileserver.com/products/e2a150b6d356492f9af0570056b2369e.jpg",
    blurb:
      "Cream cable-knit turtleneck with a classic diamond cable down the front — the turtleneck version of the shop's bestselling cream knit. Warmer collar, same cosy cable.",
    fit: "True to size",
    fabric: "Cable knit, wool-blend",
    colors: ["Cream", "Ivory"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 198,
    badge: "Trending",
  },
  {
    id: "black-straight-fit-trousers",
    name: "Black Straight-Fit Trousers",
    price: 69,
    compareAt: 92,
    category: "Bottoms",
    image:
      "https://n.nordstrommedia.com/it/bd08e089-691a-4b5c-984b-dddece7b1d50.jpeg?h=368&w=240&dpr=2",
    blurb:
      "Tailored black straight-leg trousers with a clean front crease — the workhorse of every TikTok outfit grid. Sharp with heels, easy with trainers.",
    fit: "True to size",
    fabric: "Tailored crepe, stretch waist",
    colors: ["Black"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.7,
    reviews: 98,
  },
  {
    id: "dark-indigo-wide-leg-jeans",
    name: "Dark Indigo Wide-Leg Jeans",
    price: 79,
    compareAt: 105,
    category: "Bottoms",
    image:
      "https://www.hirestreetuk.com/cdn/shop/files/Nobody_sChildWideLegJeans.jpg?v=1782378483&width=480",
    blurb:
      "Dark indigo raw-denim wide-leg jeans — the deep-wash answer to the shop's light-wash pair. High-rise, rigid denim, legs that go on forever.",
    fit: "True to size",
    fabric: "Raw rigid denim, dark indigo wash",
    colors: ["Dark Indigo", "Rinse"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.8,
    reviews: 167,
    badge: "Trending",
  },
  {
    id: "straight-leg-jeans",
    name: "Straight-Leg Jeans",
    price: 72,
    compareAt: 95,
    category: "Bottoms",
    image:
      "https://phia.com/api/proxy/https%3A%2F%2Fdi2ponv0v5otw.cloudfront.net%2Fposts%2F2024%2F06%2F22%2F667741c5c479b8a1c02b7cd9%2F6692fdc7f9927c3001313bd7.jpeg?dpl=dpl_2TQLsSGK5sCeYQ8GahU9mA9EmQHq",
    blurb:
      "High-rise straight-leg jeans in a classic mid wash — the cut between slim and wide, and the one that goes with every knit in the shop. TikTok's 12K-like everyday jean.",
    fit: "True to size",
    fabric: "Stretch denim, mid wash",
    colors: ["Mid Wash", "Light Wash"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.8,
    reviews: 187,
  },
  {
    id: "cargo-jeans",
    name: "Cargo Jeans",
    price: 76,
    compareAt: 98,
    category: "Bottoms",
    image: "https://www.gap.com/webcontent/0055/149/999/cn55149999.jpg",
    blurb:
      "Wide-leg cargo jeans with big side pockets and a faded mid wash — utility dressing, TikTok-approved. Pockets that actually hold things, style that actually lands.",
    fit: "Relaxed fit",
    fabric: "Cotton denim, cargo pockets",
    colors: ["Mid Wash", "Light Wash"],
    sizes: ["26", "28", "30", "32", "34", "36"],
    rating: 4.7,
    reviews: 154,
    badge: "Trending",
  },
  {
    id: "periwinkle-sequin-mini-dress",
    name: "Periwinkle Sequin Mini Dress",
    price: 99,
    compareAt: 129,
    category: "Dresses",
    image:
      "https://n.nordstrommedia.com/it/bc00b3dc-839a-4237-8f48-057b47bff145.jpeg?crop=pad&w=780&h=1196",
    blurb:
      "Periwinkle sequin mini with thin straps and a flared A-line skirt — the party dress for people who don't want to wear silver like everyone else. 14.8K likes and counting.",
    fit: "True to size",
    fabric: "Sequin lace over lining",
    colors: ["Periwinkle", "Lavender"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 143,
    badge: "Trending",
  },
  {
    id: "brown-sequin-backless-gown",
    name: "Brown Sequin Backless Gown",
    price: 129,
    compareAt: 169,
    category: "Dresses",
    image:
      "https://mediahub.prettylittlething.com/cno6446_chocolate_xl_1?qlt=70&w=768&ssz=true&dpr=2",
    blurb:
      "Floor-length chocolate sequin gown with a dramatic open back — the brown-sequin moment (11K likes) in full-length form. The exit is as good as the entrance.",
    fit: "Runs slim — size up",
    fabric: "All-over sequin, stretch lining",
    colors: ["Chocolate", "Bronze"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 98,
    badge: "Trending",
  },
  {
    id: "black-bodycon-midi-dress",
    name: "Black Bodycon Midi Dress",
    price: 79,
    compareAt: 105,
    category: "Dresses",
    image:
      "https://mediahub.prettylittlething.com/m5056568280953_black_xl.jpeg?qlt=70&w=480&h=720&dpr=1&fit=cvr",
    blurb:
      "Black bodycon midi with thin straps and soft ruching — the little black dress, fitted and floor-skimming. 28.5K likes of proof that simple wins.",
    fit: "Runs slim — size up",
    fabric: "Ruched stretch jersey",
    colors: ["Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 214,
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export const CATEGORIES: ("All" | Category)[] = ["All", "Tops", "Dresses", "Outerwear", "Bottoms", "Shoes", "Accessories"];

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
  {
    id: "aspen-glam",
    name: "Aspen Glam",
    description:
      "Silver sequin midi dress with the cropped faux fur jacket draped over shoulders. Faux fur + sequins — YouTube's Aspen Glam trend, party-ready.",
    image: "https://mediahub.karenmillen.com/bkk21041_silver_xl",
    productIds: ["silver-sequin-midi-dress", "cropped-faux-fur-jacket"],
  },
  {
    id: "street-smart",
    name: "Street Smart",
    description:
      "Black leather moto jacket over the royal purple knit, camel wide-leg trousers falling clean over knee-high boots. The TikTok/YouTube street look, styled.",
    image:
      "https://rennafashion.com/cdn/shop/files/3_b09483b1-eab5-4c68-b371-119f8de69097.jpg?v=1711486029&width=1426",
    productIds: [
      "black-leather-moto-jacket",
      "royal-purple-mock-neck-sweater",
      "camel-wide-leg-trousers",
      "knee-high-leather-boots",
    ],
  },
  {
    id: "saigon-heritage",
    name: "Sài Gòn Heritage",
    description:
      "Vietnamese Áo Dài in royal purple with the hand-woven nón lá — heritage dressing, head to toe. Made for Tết, weddings and every proud occasion.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/%C3%81o_D%C3%A0i_2014.jpg/960px-%C3%81o_D%C3%A0i_2014.jpg",
    productIds: ["ao-dai-vietnam", "non-la-vietnam"],
  },
  {
    id: "knit-days",
    name: "Knit Days",
    description:
      "Cream chunky cable-knit sweater over light-wash wide-leg jeans — TikTok's biggest knit trend, worn the flat-lay way.",
    image:
      "https://dtcralphlauren.scene7.com/is/image/PoloGSI/s7-AI290P08708001_alternate10?$rl_4x5_pdp$",
    productIds: ["cream-chunky-knit-sweater", "wide-leg-jeans"],
  },
  {
    id: "graphic-off-duty",
    name: "Graphic Off-Duty",
    description:
      "White graphic long-sleeve tee tucked into chocolate-brown flared pants — TikTok's Outfit 2 and Outfit 3, combined into one easy look.",
    image:
      "https://eu.lewkin.com/cdn/shop/files/d003_White_6d082206-36b0-41d0-878e-2432ee74d9a0.jpg?crop=center&height=580&v=1725240440&width=430",
    productIds: ["white-graphic-long-sleeve-tee", "brown-flared-pants"],
  },
  {
    id: "cape-and-candlelight",
    name: "Cape & Candlelight",
    description:
      "Cream faux-fur cape over the chocolate sequin backless gown — the hottest TikTok item (806.8K likes) meets the night's most dramatic exit. Pure occasion dressing.",
    image:
      "https://mediahub.prettylittlething.com/cno6446_chocolate_xl_1?qlt=70&w=768&ssz=true&dpr=2",
    productIds: ["cream-faux-fur-cape", "brown-sequin-backless-gown"],
  },
  {
    id: "denim-and-cable",
    name: "Denim & Cable",
    description:
      "Cream cable-knit turtleneck with dark indigo wide-leg jeans — the deep-wash denim answer to Knit Days. Classic, warm, endlessly re-wearable.",
    image: "https://img.jzfileserver.com/products/e2a150b6d356492f9af0570056b2369e.jpg",
    productIds: ["cream-cable-knit-turtleneck", "dark-indigo-wide-leg-jeans"],
  },
  {
    id: "street-utility",
    name: "Street Utility",
    description:
      "Black silk bomber over wide-leg cargo jeans — vintage bomber sheen meets utility pockets. The TikTok street look, cargo edition.",
    image:
      "https://cdn.shopify.com/s/files/1/0603/7241/8744/files/BD047B25-71DA-4A1E-8B0C-9FAD5BEBFEA5.jpg?v=1724239724",
    productIds: ["black-silk-bomber-jacket", "cargo-jeans"],
  },
  {
    id: "red-alert",
    name: "Red Alert",
    description:
      "Scarlet turtleneck tucked into tailored black straight trousers — one bold colour, one sharp line. The festive look that takes five minutes.",
    image: "https://img.joomcdn.net/88eafb19449a293740ca2d61ce2359cb08328849_original.jpeg",
    productIds: ["red-turtleneck-sweater", "black-straight-fit-trousers"],
  },
];

export function lookTotal(look: Look): number {
  return look.productIds.reduce((sum, id) => sum + (getProduct(id)?.price ?? 0), 0);
}
