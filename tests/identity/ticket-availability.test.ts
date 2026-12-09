import { afterEach, describe, expect, it, vi } from 'vitest'
import { eventStatus, tierAvailable, type DeskEvent } from '@/components/attendee/Desk'

const now = Date.parse('2026-10-06T22:00:00Z')
const event: DeskEvent = {
  id: 'availability-fixture', slug: 'availability-fixture', title: 'Availability fixture',
  city: 'Los Angeles', venueName: 'Fixture venue', startsAt: '2026-10-17T05:00:00Z',
  endsAt: '2026-10-17T10:00:00Z', status: 'SCHEDULED',
  ticketTiers: [{ id: 'future-tier', name: 'General admission', priceCents: 3500, currency: 'USD',
    quantityTotal: 100, quantitySold: 0, status: 'ON_SALE', salesStartAt: '2026-10-10T22:00:00Z' }],
}

afterEach(() => vi.restoreAllMocks())

describe('ticket availability labels', () => {
  it('does not advertise a future sale after its window has closed', () => {
    vi.spyOn(Date, 'now').mockReturnValue(now)
    const closed = { ...event, ticketTiers: [{ ...event.ticketTiers[0], salesStartAt: '2026-10-01T22:00:00Z', salesEndAt: '2026-10-05T22:00:00Z' }] }
    expect(tierAvailable(closed.ticketTiers[0])).toBe(false)
    expect(eventStatus(closed)).toBe('Sales closed')
  })
  it('does not advertise on-sale tickets before the sales window opens', () => {
    vi.spyOn(Date, 'now').mockReturnValue(now)
    expect(tierAvailable(event.ticketTiers[0])).toBe(false)
    expect(eventStatus(event)).toBe('Coming soon')
  })
})
