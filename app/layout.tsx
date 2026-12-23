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
import CartDrawer from "@/components/CartDrawer";
import { CartButton } from "@/components/CartButtons";
import BackToTop from "@/components/BackToTop";
import PwaStatus from "@/components/PwaStatus";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["500", "600", "700"],
});

const SITE_TITLE = "Velvet & Thread — AI Virtual Fitting Room";
const SITE_DESCRIPTION =
  "Try on clothes with AI before you buy. Upload your photo, pick a garment, and see yourself wearing it — powered by the Clothsy AI try-on API. Built for HackTheFashion Global'26.";
const SOCIAL_IMAGE = {
  url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
  width: 1200,
  height: 900,
  alt: "A shopper carrying fashion shopping bags",
};

export const viewport: Viewport = {
  themeColor: "#1c1917",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://hackthefashion-tryon-by-nguyentrongnguyen.vercel.app"),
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
    siteName: "Velvet & Thread",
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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <a
          href="#main"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-ink focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white focus-visible:ring-2 focus-visible:ring-accent"
        >
          Skip to main content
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
                        AI Fitting Room
                      </span>
                    </Link>
                    <nav className="flex min-w-0 items-center gap-0.5 text-sm font-medium max-lg:w-full max-lg:flex-wrap max-lg:justify-start sm:gap-1.5 lg:gap-2">
                      <Link href="/" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        Studio
                      </Link>
                      <Link href="/shop" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        Shop
                      </Link>
                      <Link href="/lookbook" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        Lookbook
                      </Link>
                      <Link href="/outfit-builder" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        Outfit Builder
                      </Link>
                      <Link href="/style-finder" className="shrink-0 rounded-full px-2 py-1.5 hover:bg-ink/5 lg:px-3">
                        Style Finder
                      </Link>
                      <TryOnHistoryNavLink />
                      <WishlistNavLink />
                      <CartButton />
                      <ModeBadge />
                    </nav>
                  </div>
                </header>

                <main id="main" tabIndex={-1} className="flex-1 outline-none">
                  {children}
                </main>

                <BackToTop />
                <PwaStatus />
                <CartDrawer />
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
                <p className="mt-2 max-w-xs text-sm text-ink/60">
                  An AI virtual fitting room. See yourself in every garment before you buy — fewer
                  surprises, fewer returns.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">Explore</p>
                <ul className="mt-2 space-y-1.5 text-sm text-ink/60">
                  <li>
                    <Link href="/" className="hover:text-accent">
                      Try-On Studio
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop" className="hover:text-accent">
                      Shop all
                    </Link>
                  </li>
                  <li>
                    <Link href="/lookbook" className="hover:text-accent">
                      Shoppable lookbook
                    </Link>
                  </li>
                  <li>
                    <Link href="/outfit-builder" className="hover:text-accent">
                      Outfit Builder (simulated board)
                    </Link>
                  </li>
                  <li>
                    <Link href="/style-finder" className="hover:text-accent">
                      Style Finder
                    </Link>
                  </li>
                  <li>
                    <Link href="/my-tryons" className="hover:text-accent">
                      My Try-Ons
                    </Link>
                  </li>
                  <li>
                    <Link href="/wishlist" className="hover:text-accent">
                      Your wishlist
                    </Link>
                  </li>
                  <li>
                    <Link href="/demo" className="hover:text-accent">
                      Judge demo checklist
                    </Link>
                  </li>
                  <li>
                    <Link href="/before-after" className="hover:text-accent">
                      Checkpoint: Before / After
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-accent">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq" className="hover:text-accent">
                      FAQ
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">Your photos, your rules</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  Original uploaded photos are processed only with your consent and never saved to
                  our server or shared. Derived result thumbnails stay in this browser&apos;s{" "}
                  <code className="rounded bg-cream px-1 py-0.5 font-mono text-[11px] text-ink">
                    localStorage
                  </code>{" "}
                  — clear them anytime in{" "}
                  <Link href="/my-tryons" className="underline hover:text-accent">
                    My Try-Ons
                  </Link>
                  . Live AI result images are hosted by Clothsy (up to 24h) and loaded through this
                  app&apos;s server when viewed. Only use photos of consenting adults. Installed as
                  an app, only the static catalogue shell is cached for offline browsing — AI
                  try-on needs an internet connection, and your photos are never cached by the
                  service worker.
                </p>
              </div>
            </div>
            <p className="mt-8 border-t border-ink/10 pt-4 text-xs text-ink/45">
              Built for HackTheFashion Global&apos;26 (Try-On Commerce track) by Trọng Nguyễn Web Studio
              · Powered by the Clothsy AI try-on API · Demo catalogue — checkout is a demo: no
              payment is taken and nothing is shipped.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}