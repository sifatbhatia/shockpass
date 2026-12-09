import type { Metadata } from 'next'
import { BRAND } from '@/lib/brand'
import { COPY } from '@/lib/copy'

export const siteConfig = {
  url: process.env.NEXT_PUBLIC_APP_URL ?? `https://${BRAND.domain}`,
  name: BRAND.name,
  tagline: BRAND.tagline,
  ogImage: `${process.env.NEXT_PUBLIC_APP_URL ?? `https://${BRAND.domain}`}/og-willcall.png`,
} as const

type PageMetaInput = {
  title: string
  description: string
  path?: string
  noIndex?: boolean
  images?: NonNullable<Metadata['openGraph']>['images']
  keywords?: string[]
}

export function buildPageMetadata({
  title,
  description,
  path = '',
  noIndex = false,
  images,
  keywords,
}: PageMetaInput): Metadata {
  const url = `${siteConfig.url}${path}`
  const pageTitle = title === BRAND.name || title.startsWith(`${BRAND.name},`) || title.endsWith(` | ${BRAND.name}`) ? title : `${title} | ${BRAND.name}`
  const shareImages = images ? (Array.isArray(images) ? images : [images]).map(image => typeof image === 'string' || image instanceof URL ? image : image.url) : [siteConfig.ogImage]

  return {
    title: { absolute: pageTitle },
    description,
    keywords,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: pageTitle,
      description,
      url,
      siteName: siteConfig.name,
      type: 'website',
      locale: 'en_US',
      images: images ?? [
        { url: siteConfig.ogImage, width: 1200, height: 630, alt: 'WillCall, events, tickets and check-in' },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: shareImages,
    },
  }
}

export const pageMetadata = {
  home: () =>
    buildPageMetadata({
      title: 'WillCall | event tickets and organizer tools',
      description: BRAND.tagline,
      path: '/',
      keywords: ['ticket drops', 'event ticketing', 'guest checkout', 'wallet tickets', 'door scanning'],
    }),

  events: () =>
    buildPageMetadata({
      title: COPY.findTheDrop,
      description: 'Find an independent music night, read the details, and choose your tickets.',
      path: '/events',
      keywords: ['live events', 'ticket drops', 'concert tickets', 'club tickets', 'event discovery'],
    }),

  organizers: () =>
    buildPageMetadata({
      title: 'For organizers',
      description:
        'Publish event pages, manage ticket allocations, and keep the guest list ready for the door.',
      path: '/organizers',
      keywords: ['event organizer software', 'ticketing platform', 'sell tickets online', 'door scanning', 'Stripe ticketing'],
    }),

  eventDetail: (event: {
    title: string
    subtitle?: string | null
    description: string
    posterUrl?: string | null
    slug: string
  }, preview = false) =>
    buildPageMetadata({
      title: `${preview ? 'Preview | ' : ''}${event.title} | ${BRAND.name}`,
      description: preview
        ? `Fictional event for the WillCall portfolio preview. No real tickets or admission. ${event.subtitle?.trim() || ''}`.trim()
        : event.subtitle?.trim() || event.description.replace(/\s+/g, ' ').trim().slice(0, 160),
      noIndex: preview,
      path: `/events/${event.slug}`,
      images: event.posterUrl
        ? [{ url: event.posterUrl, alt: `${event.title} poster` }]
        : undefined,
    }),

  checkout: (eventTitle: string, slug: string, preview = false) =>
      buildPageMetadata({
        title: `${preview ? 'Preview checkout' : COPY.completeOrder} | ${eventTitle} | ${BRAND.name}`,
        description: preview ? 'Create a browser-local sample booking. No payment, email delivery or real admission.' : 'Review ticket availability and complete your order.',
      path: `/events/${slug}/checkout`,
      noIndex: true,
    }),

  wallet: () =>
    buildPageMetadata({
      title: COPY.myWallet,
      description: 'Your event tickets and admission codes.',
      path: '/wallet',
      noIndex: true,
    }),

  auth: () =>
    buildPageMetadata({
      title: COPY.signIn,
      description: `${COPY.joinTheRoom} or ${COPY.launchADrop.toLowerCase()} with email or wallet.`,
      path: '/auth',
      noIndex: true,
    }),

  scan: () =>
    buildPageMetadata({
      title: COPY.doorScanner,
      description: 'Scan rotating QR passes and check guests in at the door.',
      path: '/scan',
      noIndex: true,
    }),

  dashboard: () =>
    buildPageMetadata({
      title: COPY.commandCenter,
      description: COPY.trackDemand,
      path: '/dashboard',
      noIndex: true,
    }),

  newDrop: () =>
    buildPageMetadata({
      title: COPY.openNewDrop,
      description: 'Create an event page with a venue, poster, and ticket allocations.',
      path: '/dashboard/events/new',
      noIndex: true,
    }),

  onboarding: () =>
    buildPageMetadata({
      title: COPY.setupBrand,
      description: COPY.setupBrandHint,
      path: '/dashboard/onboarding',
      noIndex: true,
    }),

  notFound: () =>
    buildPageMetadata({
      title: 'Page not found',
      description: COPY.dropNotFound,
      noIndex: true,
    }),
}
