type DemoTicketTier = {
  id: string
  eventId: string
  name: string
  description: string | null
  priceCents: number
  currency: string
  quantityTotal: number
  quantitySold: number
  maxPerOrder: number
  salesStartAt: Date | null
  salesEndAt: Date | null
  status: 'ON_SALE' | 'SOLD_OUT' | 'LOCKED'
  unlockRule: null
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}

export type DemoEvent = {
  id: string
  slug: string
  organizerId: string
  title: string
  subtitle: string | null
  description: string
  posterUrl: string
  heroVideoUrl: string | null
  venueName: string
  venueAddress: string
  city: string
  timezone: string
  lat: number | null
  lng: number | null
  startsAt: Date
  endsAt: Date
  capacity: number
  status: 'LIVE' | 'SCHEDULED' | 'SOLD_OUT'
  visibility: 'PUBLIC'
  stripeAccountId: string | null
  createdAt: Date
  updatedAt: Date
  organizer: {
    id: string
    name: string
    avatarUrl: string | null
    walletAddress?: string | null
  }
  ticketTiers: DemoTicketTier[]
}

const DAY = 86_400_000
// Demo dates are relative to the start of the current UTC day so the preview always looks alive.
const base = Math.floor(Date.now() / DAY) * DAY
const now = new Date(base)
const organizer = {
  id: 'demo_org_willcall',
  name: 'Willcall Demo',
  avatarUrl: null,
  walletAddress: null,
}

function tier(
  eventId: string,
  sortOrder: number,
  data: Pick<DemoTicketTier, 'name' | 'description' | 'priceCents' | 'currency' | 'quantityTotal' | 'quantitySold' | 'maxPerOrder' | 'status'> &
    Partial<Pick<DemoTicketTier, 'salesStartAt' | 'salesEndAt'>>
): DemoTicketTier {
  return {
    id: `demo_tier_${eventId}_${sortOrder}`,
    eventId,
    salesStartAt: null,
    salesEndAt: null,
    ...data,
    unlockRule: null,
    sortOrder,
    createdAt: now,
    updatedAt: now,
  }
}

export const DEMO_EVENTS: DemoEvent[] = [
  {
    id: 'demo_event_neon_district',
    slug: 'neon-district-block-party',
    organizerId: organizer.id,
    title: 'After Hours',
    subtitle: 'House music until late',
    description:
      'An intimate night of house music in the Annex. Warm-up selections from 10pm, followed by an extended set in the main room. Fictional event for the WillCall portfolio preview. No real tickets are sold.',
    posterUrl: '/posters/after-hours-poster.webp',
    heroVideoUrl: null,
    venueName: 'The Annex',
    venueAddress: 'Arts District, Los Angeles',
    city: 'Los Angeles',
    timezone: 'America/Los_Angeles',
    lat: null,
    lng: null,
    startsAt: new Date(base + 6 * DAY + 5 * 3_600_000),
    endsAt: new Date(base + 6 * DAY + 10 * 3_600_000),
    capacity: 775,
    status: 'LIVE',
    visibility: 'PUBLIC',
    stripeAccountId: null,
    createdAt: now,
    updatedAt: now,
    organizer,
    ticketTiers: [
      tier('demo_event_neon_district', 0, {
        name: 'Early Bird',
        description: 'First release. Same access, earlier price.',
        priceCents: 3500,
        currency: 'USD',
        quantityTotal: 200,
        quantitySold: 180,
        maxPerOrder: 4,
        status: 'ON_SALE',
      }),
      tier('demo_event_neon_district', 1, {
        name: 'General Admission',
        description: 'Main room access.',
        priceCents: 4500,
        currency: 'USD',
        quantityTotal: 500,
        quantitySold: 340,
        maxPerOrder: 6,
        status: 'ON_SALE',
      }),
      tier('demo_event_neon_district', 2, {
        name: 'VIP',
        description: 'Priority entry and lounge access.',
        priceCents: 8500,
        currency: 'USD',
        quantityTotal: 75,
        quantitySold: 60,
        maxPerOrder: 2,
        status: 'ON_SALE',
      }),
    ],
  },
  {
    id: 'demo_event_synthwave_after_dark',
    slug: 'synthwave-after-dark',
    organizerId: organizer.id,
    title: 'Soft Focus',
    subtitle: 'A listening session that turns into a dance floor',
    description:
      'Slow records, good sound, and space to settle in. A downtempo listening session gives way to a late-night dance floor at Studio B. Fictional event for the WillCall portfolio preview.',
    posterUrl: '/posters/soft-focus.webp',
    heroVideoUrl: null,
    venueName: 'Studio B',
    venueAddress: 'Silver Lake, Los Angeles',
    city: 'Los Angeles',
    timezone: 'America/Los_Angeles',
    lat: null,
    lng: null,
    startsAt: new Date(base + 14 * DAY + 3 * 3_600_000),
    endsAt: new Date(base + 14 * DAY + 8 * 3_600_000),
    capacity: 450,
    status: 'LIVE',
    visibility: 'PUBLIC',
    stripeAccountId: null,
    createdAt: now,
    updatedAt: now,
    organizer,
    ticketTiers: [
      tier('demo_event_synthwave_after_dark', 0, {
        name: 'General Admission',
        description: 'Entry to the listening session and dance floor.',
        priceCents: 4500,
        currency: 'USD',
        quantityTotal: 400,
        quantitySold: 287,
        maxPerOrder: 6,
        status: 'ON_SALE',
      }),
      tier('demo_event_synthwave_after_dark', 1, {
        name: 'Listening room',
        description: 'Reserved seating for the opening listening session.',
        priceCents: 12000,
        currency: 'USD',
        quantityTotal: 50,
        quantitySold: 50,
        maxPerOrder: 2,
        status: 'SOLD_OUT',
      }),
    ],
  },
  {
    id: 'demo_event_bass_protocol',
    slug: 'bass-protocol-vol-3',
    organizerId: organizer.id,
    title: 'Assembly',
    subtitle: 'A night in two rooms',
    description:
      'Two rooms, two selectors, one night. Breaks in the loft and deeper records downstairs, with a separate final ticket allocation. Fictional event for the WillCall portfolio preview.',
    posterUrl: '/posters/assembly.webp',
    heroVideoUrl: null,
    venueName: 'The Loft',
    venueAddress: 'Bushwick, Brooklyn',
    city: 'Brooklyn, NY',
    timezone: 'America/New_York',
    lat: null,
    lng: null,
    startsAt: new Date(base + 27 * DAY + 3 * 3_600_000),
    endsAt: new Date(base + 27 * DAY + 9 * 3_600_000),
    capacity: 1300,
    status: 'LIVE',
    visibility: 'PUBLIC',
    stripeAccountId: null,
    createdAt: now,
    updatedAt: now,
    organizer,
    ticketTiers: [
      tier('demo_event_bass_protocol', 0, {
        name: 'Early Bird',
        description: 'First release.',
        priceCents: 3000,
        currency: 'USD',
        quantityTotal: 300,
        quantitySold: 0,
        maxPerOrder: 4,
        status: 'ON_SALE',
        salesStartAt: new Date(base + 3 * DAY),
      }),
      tier('demo_event_bass_protocol', 1, {
        name: 'Tier 2',
        description: 'Second release.',
        priceCents: 4000,
        currency: 'USD',
        quantityTotal: 500,
        quantitySold: 0,
        maxPerOrder: 6,
        status: 'ON_SALE',
        salesStartAt: new Date(base + 3 * DAY),
      }),
      tier('demo_event_bass_protocol', 2, {
        name: 'Final Release',
        description: 'Final public allocation.',
        priceCents: 5000,
        currency: 'USD',
        quantityTotal: 400,
        quantitySold: 0,
        maxPerOrder: 6,
        status: 'ON_SALE',
        salesStartAt: new Date(base + 3 * DAY),
      }),
    ],
  },
]

export function listDemoEvents(input?: { limit?: number; cursor?: string; city?: string; search?: string; status?: string }) {
  const filtered = DEMO_EVENTS.filter((event) => {
    if (input?.status && event.status !== input.status) return false
    if (input?.city && !event.city.toLowerCase().includes(input.city.toLowerCase())) return false
    if (input?.search) {
      const q = input.search.toLowerCase()
      return [event.title, event.description, event.venueName, event.city].some((value) =>
        value.toLowerCase().includes(q)
      )
    }
    return true
  })

  return filtered.slice(0, input?.limit ?? filtered.length)
}

export function getDemoEventBySlug(slug: string) {
  return DEMO_EVENTS.find((event) => event.slug === slug) ?? null
}

export function getDemoTierById(id: string) {
  return DEMO_EVENTS.flatMap((event) => event.ticketTiers).find((tier) => tier.id === id) ?? null
}
