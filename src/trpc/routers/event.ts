import { z } from 'zod'
import { publicProcedure, protectedProcedure, organizerProcedure } from '../init'
import { TRPCError } from '@trpc/server'
import { prisma } from '@/lib/prisma'
import { generateSlug } from '@/utils/slug'
import { EventStatus, EventVisibility, TicketTierStatus } from '@/generated/prisma/enums'
import { getDemoEventBySlug, listDemoEvents } from '@/lib/demo-events'

const externalPosterUrlSchema = z.string().url()
const posterUrlSchema = z.string().refine(
  (value) => value.startsWith('/assets/') || value.startsWith('/posters/') || externalPosterUrlSchema.safeParse(value).success,
  'Use a valid image URL or Willcall asset path'
)

const createEventSchema = z.object({
  title: z.string().min(3).max(200),
  subtitle: z.string().max(300).optional(),
  description: z.string().min(10),
  posterUrl: posterUrlSchema,
  heroVideoUrl: z.string().url().optional(),
  venueName: z.string().min(2),
  venueAddress: z.string().min(5),
  city: z.string().min(2),
  timezone: z.string(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  startsAt: z.date(),
  endsAt: z.date(),
  capacity: z.number().int().positive(),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'UNLISTED']).default('PUBLIC'),
})

const updateEventSchema = createEventSchema.partial().extend({
  id: z.string(),
})

export const eventRouter = {
  // Save the event and its editable tiers together, so retries never create partial drafts.
  saveWorkspace: organizerProcedure
    .input(createEventSchema.omit({ visibility: true }).extend({
      id: z.string().optional(),
      tiers: z.array(z.object({
        id: z.string(), name: z.string().trim().min(2).max(100),
        priceCents: z.number().int().nonnegative(), currency: z.enum(['USD', 'EUR', 'GBP']),
        allocation: z.number().int().positive(), maxPerOrder: z.number().int().positive(),
      })).min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, tiers, ...data } = input
      if (data.endsAt <= data.startsAt) throw new TRPCError({ code: 'BAD_REQUEST', message: 'The event end must be after its start' })
      try { new Intl.DateTimeFormat('en-US', { timeZone: data.timezone }) }
      catch { throw new TRPCError({ code: 'BAD_REQUEST', message: 'Enter a valid IANA timezone' }) }
      if (tiers.reduce((sum, tier) => sum + tier.allocation, 0) > data.capacity || tiers.some(tier => tier.maxPerOrder > tier.allocation)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Ticket allocations must fit capacity and order limits must fit allocations' })
      }
      if (new Set(tiers.map(tier => tier.name.toLowerCase())).size !== tiers.length || new Set(tiers.map(tier => tier.id)).size !== tiers.length) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Use distinct ticket names and identifiers' })
      }
      return prisma.$transaction(async tx => {
        const existing = id ? await tx.event.findUnique({ where: { id }, include: { ticketTiers: { include: { _count: { select: { tickets: true, orders: true, promoCodes: true } } } } } }) : null
        if (id && !existing) throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
        if (existing && existing.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
        }
        for (const previous of existing?.ticketTiers ?? []) {
          const next = tiers.find(tier => tier.id === previous.id)
          if (!next && (previous._count.tickets || previous._count.orders || previous._count.promoCodes)) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: `Cannot remove ${previous.name}: it has booking or promotion records` })
          }
          const holds = await tx.order.aggregate({ where: { ticketTierId: previous.id, paymentStatus: 'PENDING', holdExpiresAt: { gt: new Date() } }, _sum: { quantity: true } })
          if (next && next.allocation < previous.quantitySold + (holds._sum.quantity ?? 0)) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: `${previous.name} must cover issued tickets and active holds` })
          }
        }
        let saved
        if (existing) {
          // Deliberately retain the public slug, organizer, status and all non-editor fields.
          saved = await tx.event.update({ where: { id: existing.id }, data })
        } else {
          const base = generateSlug(data.title)
          let slug = base
          let suffix = 1
          while (await tx.event.findUnique({ where: { slug } })) slug = `${base}-${suffix++}`
          saved = await tx.event.create({ data: { ...data, slug, organizerId: ctx.user.id } })
        }
        await tx.ticketTier.deleteMany({ where: { eventId: saved.id, id: { notIn: tiers.map(tier => tier.id) } } })
        for (const [sortOrder, tier] of tiers.entries()) {
          const values = { name: tier.name, priceCents: tier.priceCents, currency: tier.currency, quantityTotal: tier.allocation, maxPerOrder: tier.maxPerOrder, sortOrder }
          const previous = existing?.ticketTiers.find(row => row.id === tier.id)
          if (previous) await tx.ticketTier.update({ where: { id: previous.id }, data: values })
          else await tx.ticketTier.create({ data: { ...values, eventId: saved.id, status: 'HIDDEN' } })
        }
        return tx.event.findUniqueOrThrow({ where: { id: saved.id }, include: { ticketTiers: { orderBy: { sortOrder: 'asc' } } } })
      }, { isolationLevel: 'Serializable' })
    }),

  setTierSales: organizerProcedure
    .input(z.object({ eventId: z.string(), tierId: z.string(), open: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      const tier = await prisma.ticketTier.findUnique({ where: { id: input.tierId }, include: { event: true } })
      if (!tier || tier.eventId !== input.eventId) throw new TRPCError({ code: 'NOT_FOUND', message: 'Ticket tier not found' })
      if (tier.event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      if (input.open && ['CANCELLED', 'COMPLETED'].includes(tier.event.status)) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot open sales for this event' })
      return prisma.ticketTier.update({ where: { id: tier.id }, data: { status: input.open ? (tier.quantitySold >= tier.quantityTotal ? 'SOLD_OUT' : 'ON_SALE') : 'ENDED' } })
    }),

  list: publicProcedure
    .input(
      z.object({
        cursor: z.string().optional(),
        limit: z.number().min(1).max(50).default(20),
        city: z.string().optional(),
        status: z.enum(['DRAFT', 'SCHEDULED', 'LIVE', 'SOLD_OUT', 'COMPLETED', 'CANCELLED']).optional(),
        search: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const { cursor, limit, city, status, search } = input

      const where = {
        ...(city && { city: { contains: city, mode: 'insensitive' as const } }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
            { venueName: { contains: search, mode: 'insensitive' as const } },
          ],
        }),
        visibility: EventVisibility.PUBLIC,
        ...(status && { status: status as EventStatus }),
        ...(!status && { status: { in: [EventStatus.SCHEDULED, EventStatus.LIVE, EventStatus.SOLD_OUT] } }),
      }

      try {
        const events = await prisma.event.findMany({
          where,
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          orderBy: { startsAt: 'asc' },
          include: {
            organizer: { select: { id: true, name: true, avatarUrl: true } },
            ticketTiers: {
              where: { status: { in: [TicketTierStatus.ON_SALE, TicketTierStatus.SOLD_OUT] } },
              select: { id: true, name: true, priceCents: true, currency: true, quantityTotal: true, quantitySold: true, status: true, salesStartAt: true, salesEndAt: true },
            },
          },
        })

        let nextCursor: string | undefined
        if (events.length > limit) {
          const nextEvent = events.pop()
          nextCursor = nextEvent!.id
        }

        return { events, nextCursor }
      } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('[event.list] Database unavailable, serving demo drops:', error)
        }
        return {
          events: listDemoEvents({ limit, city, search, status }),
          nextCursor: undefined,
        }
      }
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      try {
        const event = await prisma.event.findUnique({
          where: { slug: input.slug },
          include: {
            organizer: { select: { id: true, name: true, avatarUrl: true, walletAddress: true } },
            ticketTiers: {
              where: { status: { in: ['ON_SALE', 'SOLD_OUT', 'LOCKED'] } },
              orderBy: { sortOrder: 'asc' },
            },
          },
        })

        if (!event) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
        }

        return event
      } catch (error) {
        const demoEvent = getDemoEventBySlug(input.slug)
        if (demoEvent) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn('[event.getBySlug] Serving demo drop:', input.slug, error)
          }
          return demoEvent
        }
        throw error
      }
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const event = await prisma.event.findUnique({
        where: { id: input.id },
        include: {
          ticketTiers: { orderBy: { sortOrder: 'asc' } },
          _count: { select: { orders: true, tickets: true, waitlist: true } },
        },
      })

      if (!event) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
      }

      if (event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      }

      return event
    }),

  create: organizerProcedure
    .input(createEventSchema)
    .mutation(async ({ input, ctx }) => {
      const baseSlug = generateSlug(input.title)
      let slug = baseSlug
      let counter = 1

      while (await prisma.event.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      const event = await prisma.event.create({
        data: {
          ...input,
          slug,
          organizerId: ctx.user.id,
          startsAt: new Date(input.startsAt),
          endsAt: new Date(input.endsAt),
        },
      })

      return event
    }),

  update: organizerProcedure
    .input(updateEventSchema)
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input

      const event = await prisma.event.findUnique({ where: { id } })
      if (!event) throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
      if (event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      }

      return prisma.event.update({
        where: { id },
        data: {
          ...data,
          startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
          endsAt: data.endsAt ? new Date(data.endsAt) : undefined,
        },
      })
    }),

  publish: organizerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const event = await prisma.event.findUnique({ where: { id: input.id } })
      if (!event) throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
      if (event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      }

      return prisma.event.update({
        where: { id: input.id },
        data: { status: 'SCHEDULED' },
      })
    }),

  goLive: organizerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const event = await prisma.event.findUnique({ where: { id: input.id } })
      if (!event) throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
      if (event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      }

      return prisma.event.update({
        where: { id: input.id },
        data: { status: 'LIVE' },
      })
    }),

  cancel: organizerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const event = await prisma.event.findUnique({ where: { id: input.id } })
      if (!event) throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' })
      if (event.organizerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' })
      }

      return prisma.event.update({
        where: { id: input.id },
        data: { status: 'CANCELLED' },
      })
    }),

  myEvents: protectedProcedure
    .input(z.object({ cursor: z.string().optional(), limit: z.number().min(1).max(50).default(20) }))
    .query(async ({ input, ctx }) => {
      const { cursor, limit } = input

      const events = await prisma.event.findMany({
        where: { organizerId: ctx.user.id },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { orders: true, tickets: true } },
          ticketTiers: { select: { id: true, name: true, priceCents: true, quantityTotal: true, quantitySold: true } },
        },
      })

      let nextCursor: string | undefined
      if (events.length > limit) {
        const nextEvent = events.pop()
        nextCursor = nextEvent!.id
      }

      return { events, nextCursor }
    }),
}
