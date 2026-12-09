import { loadEnvConfig } from '@next/env'
import { DEMO_EVENTS } from '../src/lib/demo-events'

async function main() {
  loadEnvConfig(process.cwd())
  const { prisma } = await import('../src/lib/prisma')
  const { isPrototypeRuntime } = await import('../src/lib/runtime-mode')
  if (!isPrototypeRuntime()) throw new Error('Only the explicitly isolated showcase database may be seeded')
  const identity = await prisma.$queryRaw<Array<{ database: string }>>`SELECT current_database() AS database`
  if (identity[0]?.database !== 'willcall') throw new Error('Unexpected database')
  try {
    await prisma.user.upsert({ where: { id: 'showcase_organizer' }, update: {}, create: {
      id: 'showcase_organizer', email: 'organizer@willcall.example', name: 'WillCall demo organizer', role: 'ORGANIZER', authProvider: 'EMAIL', organizerSlug: 'willcall-demo', organizerCity: 'Los Angeles',
    } })
    for (const event of DEMO_EVENTS) {
      const id = event.id.replace(/^demo_/, 'showcase_')
      await prisma.event.upsert({ where: { id }, update: {}, create: {
        id, organizerId: 'showcase_organizer', slug: event.slug, title: event.title, subtitle: event.subtitle,
        description: event.description, posterUrl: event.posterUrl, venueName: event.venueName,
        venueAddress: event.venueAddress, city: event.city, timezone: event.timezone,
        startsAt: event.startsAt, endsAt: event.endsAt, capacity: event.capacity, status: 'LIVE', visibility: 'PUBLIC',
      } })
      for (const tier of event.ticketTiers) {
        const tierId = tier.id.replace(/^demo_/, 'showcase_')
        await prisma.ticketTier.upsert({ where: { id: tierId }, update: {}, create: {
          id: tierId, eventId: id, name: tier.name, description: tier.description,
          priceCents: tier.priceCents, currency: tier.currency, quantityTotal: tier.quantityTotal,
          quantitySold: 0, maxPerOrder: tier.maxPerOrder, sortOrder: tier.sortOrder,
          status: tier.status === 'SOLD_OUT' ? 'LOCKED' : tier.status,
        } })
      }
    }
    const actual = await prisma.event.findMany({ where: { organizerId: 'showcase_organizer' }, select: { id: true, title: true, ticketTiers: { select: { id: true, quantitySold: true } } } })
    console.log(JSON.stringify({ database: 'willcall', events: actual.map(e => ({ id: e.id, title: e.title, tiers: e.ticketTiers.length })), tierCount: actual.reduce((n,e) => n+e.ticketTiers.length,0), orderCount: await prisma.order.count(), ticketCount: await prisma.ticket.count(), fabricatedHistoricSales: false }))
  } finally { await prisma.$disconnect() }
}
main().catch(error => { console.error(JSON.stringify({ seedFailed: true, name: error.name, code: error.code || null })); process.exitCode = 1 })
