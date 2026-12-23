import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import ModeBadge from "@/components/ModeBadge";
import { CartProvider } from "@/lib/cart";
import { WishlistProvider } from "@/lib/wishlist";
import { CompareProvider } from "@/lib/compare";
import { TryOnHistoryProvider } from "@/lib/tryOnHistory";
import { WishlistNavLink } from "@/components/WishlistButton";
import TryOnHistoryNavLink from "@/components/TryOnHistoryNavLink";
import LazyCartDrawer from "@/components/LazyCartDrawer";
import { CartButton } from "@/components/CartButtons";
import BackToTop from "@/components/BackToTop";
import PwaStatus from "@/components/PwaStatus";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageToggle from "@/components/LanguageToggle";
import { LanguageProvider, T } from "@/lib/i18n";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, SOCIAL_IMAGE } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  // Every font-display heading is font-semibold (600), incl. the italic
  // hero word — 500/700 were shipped but never used (TryOn r14).
  weight: ["600"],
});

// Site-wide defaults only (TryOn r10): each route overrides title,
// description, canonical and social cards via lib/seo pageMetadata, so
// no canonical/og:url is set here — inheriting "/" on every page would
// tell crawlers every route is the home page.

export const viewport: Viewport = {
  // Browser chrome follows the scheme; ThemeToggle rewrites these when the
  // user overrides the OS choice manually.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#171412" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  // Installable PWA shell (app/manifest.ts + public/sw.js): only the static
  // catalogue shell is cached for offline browsing. AI try-on needs the
  // network, and user photos/results are never cached by the worker.
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Velvet & Thread",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        {/* Apply the saved/system theme and the saved/browser language
            before first paint (no flash of the wrong scheme, correct
            <html lang> for screen readers). Reads only vt-theme/vt-lang. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('vt-theme');if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark'}var l=localStorage.getItem('vt-lang');document.documentElement.lang=(l==='vi'||l==='en')?l:((navigator.language||'').toLowerCase().indexOf('vi')===0?'vi':'en')}catch(e){}",
          }}
        />
        <LanguageProvider>
        <a
          href="#main"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-ink focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white focus-visible:ring-2 focus-visible:ring-accent"
        >
          <T k="a11y.skipToMain" />
        </a>
        <CartProvider>
          <WishlistProvider>
            <CompareProvider>
              <TryOnHistoryProvider>
                <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur">
                  <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2.5 lg:flex-nowrap lg:gap-4 sm:px-6 sm:py-3">
                    <Link href="/" className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-ink sm:text-lg">
                      Velvet <span className="text-accent">&amp;</span> Thread
                      <span className="ml-2 hidden rounded-full bg-ink px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wider text-white lg:inline-block">
                        <T k="brand.badge" />
                      </span>
                    </Link>
                    <nav className="flex min-w-0 items-center gap-0.5 text-sm font-medium max-lg:w-full max-lg:flex-wrap max-lg:justify-start sm:gap-1.5 lg:gap-2">
                      <Link href="/" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        <T k="nav.studio" />
                      </Link>
                      <Link href="/shop" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        <T k="nav.shop" />
                      </Link>
                      <Link href="/lookbook" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        <T k="nav.lookbook" />
                      </Link>
                      <Link href="/outfit-builder" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        <T k="nav.outfitBuilder" />
                      </Link>
                      <Link href="/style-finder" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        <T k="nav.styleFinder" />
                      </Link>
                      <TryOnHistoryNavLink />
                      <WishlistNavLink />
                      <CartButton />
                      <LanguageToggle />
                      <ThemeToggle />
                      <ModeBadge />
                    </nav>
                  </div>
                </header>

                <main id="main" tabIndex={-1} className="flex-1 outline-none">
                  {children}
                </main>

                <BackToTop />
                <PwaStatus />
                <LazyCartDrawer />
              </TryOnHistoryProvider>
            </CompareProvider>
          </WishlistProvider>
        </CartProvider>

        <footer className="border-t border-ink/10 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="grid gap-8 sm:grid-cols-3">
              <div>
                <p className="font-bold text-ink">
                  Velvet <span className="text-accent">&amp;</span> Thread
                </p>
                <p className="mt-2 max-w-xs text-sm text-ink/65">
                  <T k="footer.tagline" />
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink"><T k="footer.explore" /></p>
                <ul className="mt-2 space-y-1.5 text-sm text-ink/65">
                  <li>
                    <Link href="/" className="hover:text-accent">
                      <T k="footer.tryOnStudio" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop" className="hover:text-accent">
                      <T k="footer.shopAll" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/lookbook" className="hover:text-accent">
                      <T k="footer.shoppableLookbook" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/outfit-builder" className="hover:text-accent">
                      <T k="footer.outfitBuilder" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/style-finder" className="hover:text-accent">
                      <T k="footer.styleFinder" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/my-tryons" className="hover:text-accent">
                      <T k="nav.myTryOns" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/wishlist" className="hover:text-accent">
                      <T k="footer.yourWishlist" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/demo" className="hover:text-accent">
                      <T k="footer.judgeDemo" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/before-after" className="hover:text-accent">
                      <T k="footer.beforeAfter" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-accent">
                      <T k="footer.about" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq" className="hover:text-accent">
                      <T k="footer.faq" />
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink"><T k="footer.privacyTitle" /></p>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">
                  <T k="footer.privacy1" />{" "}
                  <code className="rounded bg-cream px-1 py-0.5 font-mono text-[11px] text-ink">
                    localStorage
                  </code>{" "}
                  <T k="footer.privacy2" />{" "}
                  <Link href="/my-tryons" className="underline hover:text-accent">
                    <T k="nav.myTryOns" />
                  </Link>
                  <T k="footer.privacy3" />
                </p>
              </div>
            </div>
            <p className="mt-8 border-t border-ink/10 pt-4 text-xs text-ink/65">
              <T k="footer.built" />
            </p>
            <p className="mt-2 text-xs text-ink/65">
              <T k="footer.languageNote" />
            </p>
          </div>
        </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}