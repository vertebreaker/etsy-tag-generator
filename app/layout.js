import Link from 'next/link';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://etsy-tag-generator.pages.dev';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Free Etsy Tag Generator & SEO Listing Audit Tool (2026)',
  description:
    'Generate 13 compliant tags under 20 chars and run a free Etsy listing SEO audit. Spot rank-killing tag errors and optimize your shop in seconds.',
  keywords: [
    'Etsy SEO',
    'Etsy tag generator',
    'Etsy listing audit',
    'Etsy SEO audit tool',
    'Etsy 13 tags tool',
    'Etsy tags 20 character limit',
    'copy etsy tags with commas',
    'Etsy keyword tool free',
    'Etsy listing description generator',
    'Etsy seller tools',
    'Etsy ranking generator',
    'Etsy tag checker',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  verification: {
    google: 'ysYgfyeSwlINtiBGeler3QdRcrGoVEWXay7Wfw-ieOs',
  },
  openGraph: {
    title: 'Free Etsy Tag Generator & SEO Listing Audit Tool',
    description:
      'Audit your Etsy listing health score and generate 13 high-ranking tags strictly under 20 characters in seconds. 100% free.',
    url: SITE_URL,
    siteName: 'Etsy SEO Suite',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Etsy Tag Generator & SEO Listing Audit Tool',
    description:
      'Audit your Etsy listing health score and generate 13 compliant tags under 20 characters instantly.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Etsy Tag Generator & SEO Listing Audit Tool',
  url: SITE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  offers: [
    {
      '@type': 'Offer',
      name: 'Free Etsy Tag Generator & Listing Audit',
      price: '0',
      priceCurrency: 'USD',
    },
    {
      '@type': 'Offer',
      name: 'Full Etsy Listing Audit & Rewrite Pass',
      price: '9.99',
      priceCurrency: 'USD',
    },
  ],
  description:
    'Free Etsy SEO tool to audit listing health, detect tag character overages, and generate 13 algorithm-compliant long-tail tags under 20 characters.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-canvas text-ink font-sans min-h-screen antialiased flex flex-col justify-between selection:bg-terracotta-100 selection:text-terracotta-700">
        <a
          href="#main-workspace"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:text-white focus:px-4 focus:py-2.5 focus:rounded-lg focus:text-sm focus:font-semibold"
        >
          Skip to workspace
        </a>

        <header className="border-b border-border bg-surface/90 backdrop-blur-sm sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-ink font-bold tracking-tight text-sm sm:text-base min-h-[44px]"
            >
              <span className="h-2.5 w-2.5 rounded-sm bg-terracotta-600 inline-block" aria-hidden="true" />
              <span>Etsy SEO Suite</span>
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium text-muted">
              <Link
                href="/#workspace"
                className="px-3 py-2 rounded-lg hover:text-ink hover:bg-canvas transition-colors min-h-[44px] inline-flex items-center"
              >
                Tool
              </Link>
              <Link
                href="/#pricing"
                className="px-3 py-2 rounded-lg hover:text-ink hover:bg-canvas transition-colors min-h-[44px] inline-flex items-center"
              >
                Pricing
              </Link>
              <Link
                href="/#categories"
                className="px-3 py-2 rounded-lg hover:text-ink hover:bg-canvas transition-colors min-h-[44px] inline-flex items-center"
              >
                25 Tag Banks
              </Link>
            </nav>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t border-border bg-surface py-8 px-4 sm:px-6 mt-20">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
            <p className="text-center sm:text-left">
              <span className="font-semibold text-ink">Etsy SEO Suite</span> — Independent seller utility tool. Not affiliated with Etsy, Inc.
            </p>
            <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
              <Link
                href="/"
                className="px-3 py-2.5 rounded-lg hover:text-ink transition-colors min-h-[44px] inline-flex items-center"
              >
                Home
              </Link>
              <Link
                href="/terms"
                className="px-3 py-2.5 rounded-lg hover:text-ink transition-colors min-h-[44px] inline-flex items-center"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy"
                className="px-3 py-2.5 rounded-lg hover:text-ink transition-colors min-h-[44px] inline-flex items-center"
              >
                Privacy Policy
              </Link>
              <Link
                href="/refund"
                className="px-3 py-2.5 rounded-lg hover:text-ink transition-colors min-h-[44px] inline-flex items-center"
              >
                Refund Policy
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}