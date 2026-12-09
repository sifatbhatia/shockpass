import { describe, expect, it } from 'vitest'
import { COPY } from '@/lib/copy'

describe('copy audit', () => {
  it('uses the approved event and organizer labels', () => {
    expect(COPY.getTickets).toBe('Get tickets')
    expect(COPY.launchDrop).toBe('Publish event')
    expect(COPY.findTheDrop).toBe('Explore events')
    expect(COPY.commandCenter).toBe('Dashboard')
    expect(COPY.openNewDrop).toBe('New event')
  })

  it('keeps ticket, sales and attendee actions specific', () => {
    expect(COPY.joinWaitlist).toBe('Join waitlist')
    expect(COPY.doorScanner).toBe('Door scanner')
    expect(COPY.ticketTiers).toBe('Ticket tiers')
    expect(COPY.openSales).toBe('Open sales')
    expect(COPY.exportAttendees).toBe('Export CSV')
    expect(COPY.createPromo).toBe('Create promo code')
  })

  it('distinguishes sale states from checkout actions', () => {
    expect(COPY.onSaleNow).toBe('On sale')
    expect(COPY.soldOut).toBe('Sold out')
    expect(COPY.saleEnded).toBe('Sale ended')
    expect(COPY.completeOrder).toBe('Complete your order')
    expect(COPY.payNow).toBe('Pay now')
  })

  it('describes checkout without implying configured payment or security guarantees', () => {
    expect(COPY.secureCheckout).toBe('Ticket selection and checkout')
    expect(COPY.trackDemand).toBe('Manage events and ticket sales')
    expect(COPY.dropDetails).toBe('Event details')
    expect(COPY.shareDrop).toBe('Share event')
    expect(COPY.setupBrandHint).toContain('dashboard')
  })
})
