import type { Metadata } from 'next'
import './reset.css'
import { SifUIScripts } from '@/components/sifui/SifUIScripts'
import { PortfolioMode } from '@/components/PortfolioMode'
import { Providers } from '@/components/Providers'
import { TRPCProvider } from '@/components/TRPCProvider'
import { BRAND, brandTitle } from '@/lib/brand'
import { siteConfig } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: brandTitle(),
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.tagline,
  applicationName: BRAND.name,
  creator: 'Sift Design',
  publisher: BRAND.name,
  category: 'event ticketing',
  keywords: ['Willcall', 'ticket drops', 'event ticketing', 'wallet passes', 'door scanning'],
  alternates: {
    canonical: siteConfig.url,
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: brandTitle(),
    description: BRAND.tagline,
    url: siteConfig.url,
    siteName: BRAND.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: 'WillCall, events, tickets and check-in' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: brandTitle(),
    description: BRAND.tagline,
    images: [siteConfig.ogImage],
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-mode="light" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/sifui/assets/SifUI-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/sifui/assets/SifUI-Semibold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* SifUI is a vendored static library with relative ../assets font URLs.
            It must stay outside the bundler and load in its documented order. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sifui/styles/tokens.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sifui/styles/components.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sifui/styles/library.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sifui/styles/navigation.css" />
        {/* WillCall layout layer: loads after SifUI so composition rules win ties. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/styles/willcall.css" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              let saved;
              try {
                saved = localStorage.getItem('willcall:mode');
              } catch (_) {}
              const mode = ['light', 'night'].includes(saved) ? saved : 'light';
              document.documentElement.dataset.mode = mode;
            })();`,
          }}
        />
      </head>
      <body>
        <SifUIScripts />
        <TRPCProvider>
          <Providers preview={process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL}>
            <PortfolioMode enabled={process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL}>
              {children}
            </PortfolioMode>
          </Providers>
        </TRPCProvider>
      </body>
    </html>
  )
}
