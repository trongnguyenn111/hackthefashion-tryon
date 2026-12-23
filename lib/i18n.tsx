"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

/**
 * Vietnamese / English UI language (TryOn r13).
 *
 * Scope: the main interface chrome — skip link, header nav, footer — plus
 * the home page sections and the small header/status widgets (theme, mode
 * badge, cart/wishlist/my-try-ons links, PWA banner, back-to-top). The
 * try-on studio internals, the other pages, catalogue data (product and
 * occasion names), SEO metadata and share cards are NOT translated yet and
 * stay in English; the footer says so in both languages.
 *
 * Fallback rule (explicit, never blank): a string missing from the chosen
 * language falls back to the English source string; a key missing from
 * English too renders the key itself so the gap is visible in development
 * instead of silently empty. Missing keys are warned once per key in dev.
 *
 * The choice persists in localStorage ("vt-lang") and syncs across tabs via
 * the storage event. Until the user chooses, a Vietnamese browser language
 * starts in Vietnamese, everything else in English. The server always
 * renders English; React re-reads the real snapshot after hydration (same
 * external-store pattern as ThemeToggle), and <html lang> is set before
 * first paint by the inline script in app/layout.tsx.
 */
export type Lang = "en" | "vi";

export const LANG_STORAGE_KEY = "vt-lang";

const en = {
  "a11y.skipToMain": "Skip to main content",
  "brand.badge": "AI Fitting Room",
  "nav.studio": "Studio",
  "nav.shop": "Shop",
  "nav.lookbook": "Lookbook",
  "nav.outfitBuilder": "Outfit Builder",
  "nav.styleFinder": "Style Finder",
  "nav.myTryOns": "My Try-Ons",
  "nav.myTryOnsSaved": "My Try-Ons, {count} saved",
  "nav.wishlist": "Wishlist",
  "nav.cart": "Cart",
  "nav.cartItemOne": "Open cart, {count} item",
  "nav.cartItemsMany": "Open cart, {count} items",
  "nav.language": "Interface language",
  "nav.themeToDark": "Switch to dark mode",
  "nav.themeToLight": "Switch to light mode",
  "mode.live": "● Live",
  "mode.liveApi": "● Live API",
  "mode.demo": "● Demo",
  "mode.demoMode": "● Demo mode",
  "mode.demoTitle": "No Clothsy API key configured yet — try-ons return mock results",
  "backToTop.label": "Back to top",
  "backToTop.text": "↑ Top",
  "pwa.offlineTitle": "You're offline.",
  "pwa.offlineBody":
    "Pages you visited can reopen from the cached catalogue shell (product photos may be missing). AI try-on needs an internet connection — your photos are never cached.",
  "pwa.installTitle": "Install Velvet & Thread",
  "pwa.installBody": "for an offline catalogue shell. AI try-on still needs internet.",
  "pwa.install": "Install",
  "pwa.dismissInstall": "Dismiss install prompt",

  "footer.tagline":
    "An AI virtual fitting room. See yourself in every garment before you buy — fewer surprises, fewer returns.",
  "footer.explore": "Explore",
  "footer.tryOnStudio": "Try-On Studio",
  "footer.shopAll": "Shop all",
  "footer.shoppableLookbook": "Shoppable lookbook",
  "footer.outfitBuilder": "Outfit Builder (simulated board)",
  "footer.styleFinder": "Style Finder",
  "footer.yourWishlist": "Your wishlist",
  "footer.judgeDemo": "Judge demo checklist",
  "footer.beforeAfter": "Checkpoint: Before / After",
  "footer.about": "About",
  "footer.faq": "FAQ",
  "footer.privacyTitle": "Your photos, your rules",
  "footer.privacy1":
    "Original uploaded photos are processed only with your consent and never saved to our server or shared. Derived result thumbnails stay in this browser's",
  "footer.privacy2": "— clear them anytime in",
  "footer.privacy3":
    ". Live AI result images are hosted by Clothsy (up to 24h) and loaded through this app's server when viewed. Only use photos of consenting adults. Installed as an app, only the static catalogue shell is cached for offline browsing — AI try-on needs an internet connection, and your photos are never cached by the service worker.",
  "footer.built":
    "Built for HackTheFashion Global'26 (Try-On Commerce track) by Trọng Nguyễn Web Studio · Powered by the Clothsy AI try-on API · Demo catalogue — checkout is a demo: no payment is taken and nothing is shipped.",
  "footer.languageNote":
    "Language: the main interface is available in English and Tiếng Việt (header toggle, saved on this device). Pages and catalogue data not yet translated stay in English.",

  "home.heroNew": "✦ New — try on clothes you already own →",
  "home.heroTitleBefore": "See it on",
  "home.heroTitleEm": "you",
  "home.heroTitleAfter": "before you buy it.",
  "home.heroSub":
    "Upload your photo, pick any garment, and our AI fitting room shows you wearing it in seconds. Buy with confidence — and stop sending clothes back.",
  "home.heroCtaTry": "Try it on now — free",
  "home.heroCtaShop": "Browse the shop",
  "home.heroTickAccount": "✓ No account needed",
  "home.heroTickApp": "✓ No app to install",
  "home.heroTickFree": "✓ Free to try",
  "home.statTimeLabel": "Try-on time",
  "home.statTimeValue": "~30 sec",
  "home.statReturnsLabel": "Size returns cut by",
  "home.statReturnsValue": "up to 8%*",
  "home.statGarmentsLabel": "Garments",
  "home.statGarmentsValue": "{count} styles",
  "home.statFootnote":
    "*Zalando reported avoiding ~8% of size-related returns in 2025 with better fit guidance; our fit guidance and size recommender aim to get the size right first time.",
  "home.floatBadgeTitle": "AI try-on · ~30 sec",
  "home.floatBadgeSub": "Realistic fit preview",
  "home.floatLookTitle": "Styled look — try each piece on yourself below.",
  "home.floatLookSub": "Every product page has its own fitting room",
  "home.studioTitle": "The fitting room",
  "home.studioSub": "Three steps. No account, no app install, no card.",
  "home.studioPowered": "Powered by the Clothsy AI try-on API",
  "home.ownEyebrow": "Not in our shop? No problem",
  "home.ownTitle": "Try on anything you already own.",
  "home.ownBody":
    "Snap a photo of a jacket, a dress, a vintage find — upload it in the fitting room and see it on you in seconds. The shop is a starting point, not a limit.",
  "home.ownCta": "Try your own garment →",
  "home.ownCtaStudio": "Open the fitting room",
  "home.ownStep1": "Photograph the garment flat, in good light",
  "home.ownStep2": "Upload it in step 2 of the fitting room",
  "home.ownStep3": "See it on you — then decide",
  "home.howTitle": "How it works",
  "home.how1Title": "Upload your photo",
  "home.how1Body":
    "One full-length, front-facing photo. It goes straight to the try-on service — we never store it.",
  "home.how2Title": "Pick a garment",
  "home.how2Body":
    "Anything in the shop, or upload a photo of a piece you already own. The AI reads the cut, fabric and fit.",
  "home.how3Title": "See it on you",
  "home.how3Body":
    "A realistic image of you wearing it, in about 30 seconds — with a size recommendation so it fits first time.",
  "home.howMore": "Learn more about how we built it →",
  "home.featuredTitle": "Featured styles",
  "home.featuredSub": "Top-rated by shoppers. Every product page has its own fitting room.",
  "home.viewAll": "View all →",
  "home.trendingTitle": "Trending now",
  "home.trendingSub": "The pieces TikTok can't stop wearing this week.",
  "home.trendingBadge": "Trending on TikTok · {count} reviews",
  "home.occasionTitle": "Shop by occasion",
  "home.occasionSub": "Not sure where to start? Pick the moment — we'll pick the pieces.",
  "home.styleFinderEyebrow": "New · Style Finder",
  "home.styleFinderTitle": "What should I wear?",
  "home.styleFinderBody":
    "Pick an occasion and the weather you're dressing for — Cold, Mild or Warm, your pick, not a forecast. We match {looks} styled looks and {pieces} pieces by their real category and fabric, ready to try on.",
  "home.styleFinderCta": "Open the Style Finder →",
  "home.recentTitle": "Recently viewed",
  "home.recentSub": "Pick up where you left off — try one on.",
  "home.lookbookEyebrow": "Shoppable lookbook",
  "home.lookbookTitle": "Outfits, not just items.",
  "home.lookbookBody":
    "Every look is a complete outfit you can try on piece by piece — then buy the whole thing in one tap. Styled by our (human) team, fitted by AI.",
  "home.lookbookCta": "Explore the lookbook →",
} as const;

export type MessageKey = keyof typeof en;

/** Partial on purpose: any key added to `en` without a translation falls
 * back to English (see translate) instead of breaking the build or the UI. */
const vi: Partial<Record<MessageKey, string>> = {
  "a11y.skipToMain": "Bỏ qua tới nội dung chính",
  "brand.badge": "Phòng thử đồ AI",
  "nav.studio": "Studio",
  "nav.shop": "Cửa hàng",
  "nav.lookbook": "Lookbook",
  "nav.outfitBuilder": "Phối đồ",
  "nav.styleFinder": "Tìm phong cách",
  "nav.myTryOns": "Lần thử của tôi",
  "nav.myTryOnsSaved": "Lần thử của tôi, đã lưu {count}",
  "nav.wishlist": "Yêu thích",
  "nav.cart": "Giỏ hàng",
  "nav.cartItemOne": "Mở giỏ hàng, {count} món",
  "nav.cartItemsMany": "Mở giỏ hàng, {count} món",
  "nav.language": "Ngôn ngữ giao diện",
  "nav.themeToDark": "Chuyển sang chế độ tối",
  "nav.themeToLight": "Chuyển sang chế độ sáng",
  "mode.live": "● Trực tiếp",
  "mode.liveApi": "● API trực tiếp",
  "mode.demo": "● Demo",
  "mode.demoMode": "● Chế độ demo",
  "mode.demoTitle": "Chưa cấu hình khóa API Clothsy — kết quả thử đồ là bản mô phỏng",
  "backToTop.label": "Về đầu trang",
  "backToTop.text": "↑ Lên đầu",
  "pwa.offlineTitle": "Bạn đang ngoại tuyến.",
  "pwa.offlineBody":
    "Trang đã xem có thể mở lại từ bản catalogue đã lưu (ảnh sản phẩm có thể thiếu). Thử đồ AI cần kết nối internet — ảnh của bạn không bao giờ bị lưu đệm.",
  "pwa.installTitle": "Cài Velvet & Thread",
  "pwa.installBody": "để xem catalogue ngoại tuyến. Thử đồ AI vẫn cần internet.",
  "pwa.install": "Cài đặt",
  "pwa.dismissInstall": "Đóng gợi ý cài đặt",

  "footer.tagline":
    "Phòng thử đồ ảo bằng AI. Thấy mình mặc từng món trước khi mua — ít bất ngờ, ít trả hàng.",
  "footer.explore": "Khám phá",
  "footer.tryOnStudio": "Studio thử đồ",
  "footer.shopAll": "Xem tất cả sản phẩm",
  "footer.shoppableLookbook": "Lookbook mua được",
  "footer.outfitBuilder": "Phối đồ (bảng mô phỏng)",
  "footer.styleFinder": "Tìm phong cách",
  "footer.yourWishlist": "Danh sách yêu thích của bạn",
  "footer.judgeDemo": "Checklist demo cho giám khảo",
  "footer.beforeAfter": "Checkpoint: Trước / Sau",
  "footer.about": "Giới thiệu",
  "footer.faq": "Hỏi đáp",
  "footer.privacyTitle": "Ảnh của bạn, luật của bạn",
  "footer.privacy1":
    "Ảnh gốc bạn tải lên chỉ được xử lý khi bạn đồng ý, không bao giờ lưu trên máy chủ của chúng tôi hay chia sẻ. Ảnh thu nhỏ của kết quả nằm trong",
  "footer.privacy2": "của trình duyệt này — xóa bất cứ lúc nào trong",
  "footer.privacy3":
    ". Ảnh kết quả AI trực tiếp do Clothsy lưu trữ (tối đa 24 giờ) và được tải qua máy chủ của ứng dụng này khi xem. Chỉ dùng ảnh của người trưởng thành đã đồng ý. Khi cài như ứng dụng, chỉ phần catalogue tĩnh được lưu đệm để xem ngoại tuyến — thử đồ AI cần kết nối internet, và ảnh của bạn không bao giờ bị service worker lưu đệm.",
  "footer.built":
    "Xây dựng cho HackTheFashion Global'26 (hạng mục Try-On Commerce) bởi Trọng Nguyễn Web Studio · Dùng API thử đồ AI Clothsy · Catalogue demo — thanh toán là demo: không thu tiền và không giao hàng.",
  "footer.languageNote":
    "Ngôn ngữ: giao diện chính có tiếng Anh và tiếng Việt (nút chọn ở đầu trang, lưu trên thiết bị này). Trang và dữ liệu catalogue chưa dịch sẽ giữ tiếng Anh.",

  "home.heroNew": "✦ Mới — thử đồ bạn đã có sẵn →",
  "home.heroTitleBefore": "Mặc thử trên",
  "home.heroTitleEm": "chính bạn",
  "home.heroTitleAfter": "trước khi mua.",
  "home.heroSub":
    "Tải ảnh của bạn, chọn một món đồ, phòng thử AI sẽ cho bạn thấy mình mặc nó trong vài giây. Mua tự tin — và khỏi gửi trả hàng.",
  "home.heroCtaTry": "Thử ngay — miễn phí",
  "home.heroCtaShop": "Xem cửa hàng",
  "home.heroTickAccount": "✓ Không cần tài khoản",
  "home.heroTickApp": "✓ Không cần cài ứng dụng",
  "home.heroTickFree": "✓ Thử miễn phí",
  "home.statTimeLabel": "Thời gian thử đồ",
  "home.statTimeValue": "~30 giây",
  "home.statReturnsLabel": "Giảm trả hàng do size",
  "home.statReturnsValue": "tới 8%*",
  "home.statGarmentsLabel": "Trang phục",
  "home.statGarmentsValue": "{count} mẫu",
  "home.statFootnote":
    "*Zalando báo cáo tránh được ~8% lượt trả hàng do size trong năm 2025 nhờ hướng dẫn vừa vặn tốt hơn; hướng dẫn size của chúng tôi nhằm chọn đúng size ngay lần đầu.",
  "home.floatBadgeTitle": "Thử đồ AI · ~30 giây",
  "home.floatBadgeSub": "Xem trước độ vừa chân thật",
  "home.floatLookTitle": "Bộ đồ đã phối — thử từng món trên người bạn ở dưới.",
  "home.floatLookSub": "Mỗi trang sản phẩm có phòng thử riêng",
  "home.studioTitle": "Phòng thử đồ",
  "home.studioSub": "Ba bước. Không tài khoản, không cài ứng dụng, không thẻ.",
  "home.studioPowered": "Dùng API thử đồ AI Clothsy",
  "home.ownEyebrow": "Không có trong shop? Không sao",
  "home.ownTitle": "Thử bất cứ món nào bạn đã có.",
  "home.ownBody":
    "Chụp một chiếc áo khoác, một chiếc váy, một món đồ vintage — tải lên phòng thử và thấy mình mặc nó trong vài giây. Cửa hàng là điểm bắt đầu, không phải giới hạn.",
  "home.ownCta": "Thử đồ của bạn →",
  "home.ownCtaStudio": "Mở phòng thử đồ",
  "home.ownStep1": "Chụp món đồ trải phẳng, đủ sáng",
  "home.ownStep2": "Tải lên ở bước 2 của phòng thử",
  "home.ownStep3": "Thấy mình mặc nó — rồi quyết định",
  "home.howTitle": "Cách hoạt động",
  "home.how1Title": "Tải ảnh của bạn",
  "home.how1Body":
    "Một ảnh toàn thân, nhìn thẳng. Ảnh đi thẳng tới dịch vụ thử đồ — chúng tôi không lưu lại.",
  "home.how2Title": "Chọn một món đồ",
  "home.how2Body":
    "Bất cứ món nào trong shop, hoặc tải ảnh món bạn đã có. AI đọc kiểu dáng, chất vải và độ vừa.",
  "home.how3Title": "Thấy mình mặc nó",
  "home.how3Body":
    "Ảnh chân thật bạn mặc món đồ, trong khoảng 30 giây — kèm gợi ý size để vừa ngay lần đầu.",
  "home.howMore": "Tìm hiểu cách chúng tôi xây dựng →",
  "home.featuredTitle": "Mẫu nổi bật",
  "home.featuredSub": "Được người mua đánh giá cao. Mỗi trang sản phẩm có phòng thử riêng.",
  "home.viewAll": "Xem tất cả →",
  "home.trendingTitle": "Đang thịnh hành",
  "home.trendingSub": "Những món TikTok mặc mãi không chán tuần này.",
  "home.trendingBadge": "Đang hot trên TikTok · {count} đánh giá",
  "home.occasionTitle": "Mua theo dịp",
  "home.occasionSub": "Chưa biết bắt đầu từ đâu? Chọn dịp — chúng tôi chọn món.",
  "home.styleFinderEyebrow": "Mới · Tìm phong cách",
  "home.styleFinderTitle": "Hôm nay mặc gì?",
  "home.styleFinderBody":
    "Chọn một dịp và thời tiết bạn mặc cho — Lạnh, Dịu hoặc Ấm, bạn tự chọn, không phải dự báo. Chúng tôi ghép {looks} bộ đồ đã phối và {pieces} món theo đúng danh mục và chất vải thật, sẵn sàng thử.",
  "home.styleFinderCta": "Mở Tìm phong cách →",
  "home.recentTitle": "Đã xem gần đây",
  "home.recentSub": "Tiếp tục chỗ bạn dừng — thử một món nhé.",
  "home.lookbookEyebrow": "Lookbook mua được",
  "home.lookbookTitle": "Nguyên bộ đồ, không chỉ từng món.",
  "home.lookbookBody":
    "Mỗi bộ là một outfit hoàn chỉnh bạn thử từng món — rồi mua cả bộ trong một chạm. Đội (người thật) của chúng tôi phối, AI canh độ vừa.",
  "home.lookbookCta": "Khám phá lookbook →",
};

/** Exported for coverage checks; treat as read-only in app code. */
export const MESSAGES: Record<Lang, Partial<Record<MessageKey, string>>> = { en, vi };

const warned = new Set<string>();

/**
 * Resolve one string. Fallback chain, in order:
 * chosen language → English source → the key itself (visible gap, dev-warned).
 * `{name}` placeholders are filled from vars; unknown placeholders stay as-is.
 */
export function translate(
  lang: Lang,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let text: string | undefined = MESSAGES[lang][key];
  if (text === undefined) {
    if (process.env.NODE_ENV !== "production" && !warned.has(`${lang}:${key}`)) {
      warned.add(`${lang}:${key}`);
      console.warn(`[i18n] missing "${key}" for "${lang}" — falling back to English`);
    }
    text = en[key] ?? key;
  }
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match,
    );
  }
  return text;
}

/* --- External store: localStorage choice + browser-language default --- */

const listeners = new Set<() => void>();
let current: Lang | null = null;

function detectLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "vi" || saved === "en") return saved;
  } catch {
    // Private-mode storage failure: fall through to the browser language.
  }
  return window.navigator.language?.toLowerCase().startsWith("vi") ? "vi" : "en";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== LANG_STORAGE_KEY) return;
    current = detectLang();
    document.documentElement.lang = current;
    listeners.forEach((listener) => listener());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Lang {
  if (current === null) current = detectLang();
  return current;
}

function getServerSnapshot(): Lang {
  // The server cannot know the saved/browser language; it renders English
  // and React re-reads the real snapshot right after hydration.
  return "en";
}

export function setLanguage(next: Lang) {
  current = next;
  document.documentElement.lang = next;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Storage unavailable: the choice still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}

/* --- React bindings --- */

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: setLanguage,
  t: (key, vars) => translate("en", key, vars),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );
  return (
    <LanguageContext.Provider value={{ lang, setLang: setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

/** Leaf translator for server-rendered spots (layout, home page). */
export function T({
  k,
  vars,
}: {
  k: MessageKey;
  vars?: Record<string, string | number>;
}) {
  const { t } = useLanguage();
  return <>{t(k, vars)}</>;
}
