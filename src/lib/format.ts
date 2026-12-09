import { availableTiers, type SaleEvent, type SaleTier } from '@/lib/ticket-availability'

export type PricedTier = SaleTier & { priceCents: number; currency: string }

export function formatMoney(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function formatEventDate(value: Date | string, timezone?: string, weekday = false) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(weekday ? { weekday: 'short' as const } : {}),
    timeZone: timezone,
  }).format(new Date(value))
}

export function formatEventTime(value: Date | string, timezone?: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(new Date(value))
}

function cheapestTier<T extends PricedTier>(event: SaleEvent<T>): T | null {
  const tiers = availableTiers(event)
  if (!tiers.length) return null
  return tiers.reduce((best, tier) => (tier.priceCents < best.priceCents ? tier : best))
}

/** "From $35" while tickets are on sale, null otherwise (the status chip carries the state). */
export function priceLine(event: SaleEvent<PricedTier>, prefix = 'From') {
  const tier = cheapestTier(event)
  if (!tier) return null
  return `${prefix} ${formatMoney(tier.priceCents, tier.currency)}`
}

export function cityShort(city: string) {
  return city.split(',')[0]
}

