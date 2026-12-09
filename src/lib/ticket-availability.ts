export type SaleTier = {
  status?: string
  quantityTotal: number
  quantitySold: number
  salesStartAt?: Date | string | null
  salesEndAt?: Date | string | null
}

export type SaleEvent<T extends SaleTier = SaleTier> = {
  status: string
  endsAt?: Date | string
  ticketTiers: T[]
}

export function tierAvailable(tier: SaleTier, now = Date.now()) {
  return tier.status === 'ON_SALE' && tier.quantityTotal > tier.quantitySold &&
    (!tier.salesStartAt || new Date(tier.salesStartAt).getTime() <= now) &&
    (!tier.salesEndAt || new Date(tier.salesEndAt).getTime() >= now)
}

export function availableTiers<T extends SaleTier>(event: SaleEvent<T>, now = Date.now()): T[] {
  if (!['LIVE', 'SCHEDULED'].includes(event.status)) return []
  if (event.endsAt && new Date(event.endsAt).getTime() <= now) return []
  return event.ticketTiers.filter(tier => tierAvailable(tier, now))
}

export function eventStatus(event: SaleEvent, now = Date.now()) {
  if (event.status === 'CANCELLED') return 'Cancelled'
  if (event.status === 'COMPLETED' || (event.endsAt && new Date(event.endsAt).getTime() <= now)) return 'Ended'
  if (event.status === 'DRAFT') return 'Draft'
  if (event.status === 'SOLD_OUT' || (event.ticketTiers.length > 0 && event.ticketTiers.every(tier => tier.quantitySold >= tier.quantityTotal))) return 'Sold out'
  if (availableTiers(event, now).length) return 'On sale'
  if (event.ticketTiers.some(tier => tier.status === 'ON_SALE' && tier.salesStartAt && new Date(tier.salesStartAt).getTime() > now)) return 'Coming soon'
  if (event.status === 'SCHEDULED' && (event.ticketTiers.length === 0 || event.ticketTiers.some(tier => tier.status === 'LOCKED'))) return 'Coming soon'
  return 'Sales closed'
}
