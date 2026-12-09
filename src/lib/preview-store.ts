import type { DemoEvent } from '@/lib/demo-events'

export type PreviewPass = {
  id: string
  code: string
  bookingId: string
  eventId: string
  eventSlug: string
  eventTitle: string
  venueName: string
  city: string
  startsAt: string
  posterUrl: string
  tierName: string
  holderName: string
  status: 'valid' | 'admitted'
  admittedAt: string | null
}

export type PreviewBooking = {
  id: string
  eventId: string
  eventSlug: string
  eventTitle: string
  venueName: string
  city: string
  startsAt: string
  posterUrl: string
  currency: string
  tierName: string
  priceCents: number
  quantity: number
  totalCents: number
  email: string
  name: string
  createdAt: string
  passes: PreviewPass[]
}

const KEY = 'willcall:preview-bookings:v1'
export const PREVIEW_UPDATED = 'willcall:preview-updated'

export function getPreviewBookings(): PreviewBooking[] {
  if (typeof window === 'undefined') return []
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter((item): item is PreviewBooking => item && typeof item.id === 'string' && typeof item.eventId === 'string' && Array.isArray(item.passes))
  } catch {
    return []
  }
}

function persist(bookings: PreviewBooking[]) {
  if (typeof window === 'undefined') throw new Error('Preview tickets can only be saved in your browser.')
  try {
    window.localStorage.setItem(KEY, JSON.stringify(bookings))
    window.dispatchEvent(new Event(PREVIEW_UPDATED))
  } catch {
    throw new Error('Your browser could not save this preview ticket. Allow local storage and try again.')
  }
}

export function createPreviewBooking(event: DemoEvent, tierId: string, quantity: number, email: string, name: string): PreviewBooking {
  const tier = event.ticketTiers.find((item) => item.id === tierId)
  if (!tier || tier.status !== 'ON_SALE' || event.status !== 'LIVE') throw new Error('This ticket is not on sale.')
  const bookings = getPreviewBookings()
  const reserved = bookings.filter((item) => item.eventId === event.id && item.tierName === tier.name).reduce((total, item) => total + item.quantity, 0)
  const available = Math.max(0, tier.quantityTotal - tier.quantitySold - reserved)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > Math.min(tier.maxPerOrder, available)) throw new Error('Choose an available ticket quantity.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new Error('Enter a valid email address.')
  if (!name.trim()) throw new Error('Enter the name for your pass.')
  const id = `preview_${crypto.randomUUID()}`
  const booking: PreviewBooking = {
    id,
    eventId: event.id,
    eventSlug: event.slug,
    eventTitle: event.title,
    venueName: event.venueName,
    city: event.city,
    startsAt: new Date(event.startsAt).toISOString(),
    posterUrl: event.posterUrl,
    currency: tier.currency,
    tierName: tier.name,
    priceCents: tier.priceCents,
    quantity,
    totalCents: tier.priceCents * quantity,
    email: email.trim(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
    passes: Array.from({ length: quantity }, () => {
      const passId = `preview_pass_${crypto.randomUUID()}`
      return {
        id: passId,
        code: `WC-PREVIEW-${crypto.randomUUID()}`,
        bookingId: id,
        eventId: event.id,
        eventSlug: event.slug,
        eventTitle: event.title,
        venueName: event.venueName,
        city: event.city,
        startsAt: new Date(event.startsAt).toISOString(),
        posterUrl: event.posterUrl,
        tierName: tier.name,
        holderName: name.trim(),
        status: 'valid' as const,
        admittedAt: null,
      }
    }),
  }
  persist([booking, ...bookings])
  return booking
}

export function findPreviewPass(code: string): PreviewPass | null {
  const query = code.trim()
  return getPreviewBookings().flatMap((booking) => booking.passes).find((pass) => pass.code === query || pass.id === query) ?? null
}

export function markPreviewPassAdmitted(id: string): PreviewPass | null {
  const bookings = getPreviewBookings()
  let admitted: PreviewPass | null = null
  for (const booking of bookings) {
    const pass = booking.passes.find((item) => item.id === id)
    if (pass) {
      if (pass.status === 'admitted') return pass
      pass.status = 'admitted'
      pass.admittedAt = new Date().toISOString()
      admitted = pass
      break
    }
  }
  if (admitted) persist(bookings)
  return admitted
}

