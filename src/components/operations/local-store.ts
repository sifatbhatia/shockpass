"use client"

import { useEffect, useState } from 'react'
import { DEMO_EVENTS } from '@/lib/demo-events'
import { getPreviewBookings, PREVIEW_UPDATED, type PreviewBooking } from '@/lib/preview-store'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { trpc } from '@/trpc/client'

export type OperationsTier = { id: string; name: string; priceCents: number; currency: string; allocation: number; maxPerOrder: number; quantitySold?: number; status?: string }
export type OperationsEvent = {
  id: string; slug: string; title: string; description: string; posterUrl: string
  venueName: string; venueAddress: string; city: string; timezone: string
  startsAt: string; endsAt: string; capacity: number; source: 'sample' | 'draft' | 'database'
  tiers: OperationsTier[]; savedAt?: string; status?: string; bookedCount?: number; admittedCount?: number
}
export type OperationsPass = Omit<PreviewBooking['passes'][number], 'status'> & { status: 'valid' | 'admitted' | 'refunded' | 'voided' | 'transferred' }
type OperationsBooking = Omit<PreviewBooking, 'passes'> & { passes: OperationsPass[] }
export type OrganizerProfile = { name: string; slug: string; city: string; email: string }
const EVENTS_KEY = 'willcall.operations.events.v1'
const PROFILE_KEY = 'willcall.operations.profile.v1'
const CHANGED = 'willcall:operations-changed'

export function useOperationsPreview() {
  return usePortfolioMode()
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try { const text = localStorage.getItem(key); return text ? JSON.parse(text) as T : fallback } catch { return fallback }
}

function isEvent(value: unknown): value is OperationsEvent {
  if (!value || typeof value !== 'object') return false
  const e = value as OperationsEvent
  return [e.id, e.slug, e.title, e.description, e.posterUrl, e.venueName, e.venueAddress, e.city, e.timezone, e.startsAt, e.endsAt].every(v => typeof v === 'string') &&
    Number.isFinite(Date.parse(e.startsAt)) && Number.isFinite(Date.parse(e.endsAt)) && Number.isInteger(e.capacity) && e.capacity > 0 &&
    (e.source === 'sample' || e.source === 'draft') && Array.isArray(e.tiers) && e.tiers.length > 0 &&
    e.tiers.every(t => t && typeof t.id === 'string' && typeof t.name === 'string' && typeof t.currency === 'string' && Number.isInteger(t.priceCents) && t.priceCents >= 0 && Number.isInteger(t.allocation) && t.allocation > 0 && Number.isInteger(t.maxPerOrder) && t.maxPerOrder > 0)
}

function getOperationsEvents(): OperationsEvent[] {
  const raw = read<unknown>(EVENTS_KEY, [])
  const saved = Array.isArray(raw) ? raw.filter(isEvent) : []
  const samples: OperationsEvent[] = DEMO_EVENTS.map(e => ({
    id: e.id, slug: e.slug, title: e.title, description: e.description, posterUrl: e.posterUrl,
    venueName: e.venueName, venueAddress: e.venueAddress, city: e.city, timezone: e.timezone,
    startsAt: new Date(e.startsAt).toISOString(), endsAt: new Date(e.endsAt).toISOString(), capacity: e.capacity, source: 'sample',
    tiers: e.ticketTiers.map(t => ({ id: t.id, name: t.name, priceCents: t.priceCents, currency: t.currency, allocation: t.quantityTotal, maxPerOrder: t.maxPerOrder })),
  }))
  return [...samples.map(e => saved.find(s => s.id === e.id) ?? e), ...saved.filter(e => e.source === 'draft' && !samples.some(s => s.id === e.id))]
}

export function saveOperationsEvent(event: OperationsEvent) {
  const raw = read<unknown>(EVENTS_KEY, [])
  const saved = Array.isArray(raw) ? raw.filter(isEvent) : []
  const next = { ...event, savedAt: new Date().toISOString() }
  localStorage.setItem(EVENTS_KEY, JSON.stringify([...saved.filter(e => e.id !== event.id), next]))
  window.dispatchEvent(new Event(CHANGED))
  return next
}

export function getOrganizerProfile(): OrganizerProfile {
  const empty = { name: '', slug: '', city: '', email: '' }
  const raw = read<unknown>(PROFILE_KEY, empty)
  if (!raw || typeof raw !== 'object') return empty
  const p = raw as OrganizerProfile
  return { name: typeof p.name === 'string' ? p.name : '', slug: typeof p.slug === 'string' ? p.slug : '', city: typeof p.city === 'string' ? p.city : '', email: typeof p.email === 'string' ? p.email : '' }
}

export function saveOrganizerProfile(profile: OrganizerProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  window.dispatchEvent(new Event(CHANGED))
}

type OperationsData<Booking extends OperationsBooking> = {
  events: OperationsEvent[]; bookings: Booking[]; profile: OrganizerProfile; loaded: boolean;
  preview: boolean; error: { message: string } | null; refresh: () => void;
}

// No event argument means there is no server ticket ledger. This preserves the
// browser-only wallet's narrow pass type without treating inactive server tickets as valid.
export function useOperationsData(): OperationsData<PreviewBooking>
export function useOperationsData(eventId: string | undefined): OperationsData<OperationsBooking>
export function useOperationsData(eventId?: string): OperationsData<OperationsBooking> {
  const preview = useOperationsPreview()
  const query = trpc.organizer.workspace.useQuery({ eventId: eventId || undefined }, { enabled: !preview, refetchOnWindowFocus: true })
  const [data, setData] = useState<{ events: OperationsEvent[]; bookings: PreviewBooking[]; profile: OrganizerProfile; loaded: boolean }>({ events: [], bookings: [], profile: { name: '', slug: '', city: '', email: '' }, loaded: false })
  useEffect(() => {
    if (!preview) return
    const refresh = () => {
      let bookings: PreviewBooking[] = []
      try { bookings = getPreviewBookings() } catch { /* An empty ledger is safer than invented bookings. */ }
      setData({ events: getOperationsEvents(), bookings, profile: getOrganizerProfile(), loaded: true })
    }
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener(CHANGED, refresh)
    window.addEventListener(PREVIEW_UPDATED, refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener(CHANGED, refresh)
      window.removeEventListener(PREVIEW_UPDATED, refresh)
    }
  }, [preview])
  const snapshot = query.data
  const events: OperationsEvent[] = snapshot?.events.map(event => ({
    id: event.id, slug: event.slug, title: event.title, description: event.description,
    posterUrl: event.posterUrl, venueName: event.venueName, venueAddress: event.venueAddress,
    city: event.city, timezone: event.timezone, startsAt: event.startsAt.toISOString(), endsAt: event.endsAt.toISOString(),
    capacity: event.capacity, source: 'database', status: event.status, savedAt: event.updatedAt.toISOString(),
    bookedCount: event._count.tickets, admittedCount: event.admittedCount,
    tiers: event.ticketTiers.map(tier => ({ id: tier.id, name: tier.name, priceCents: tier.priceCents,
      currency: tier.currency, allocation: tier.quantityTotal, maxPerOrder: tier.maxPerOrder, quantitySold: tier.quantitySold, status: tier.status })),
  })) ?? []
  const bookings: OperationsBooking[] = snapshot?.tickets.map(ticket => {
    const event = ticket.event
    const tier = ticket.ticketTier
    const details = { eventId: event.id, eventSlug: event.slug, eventTitle: event.title, venueName: event.venueName,
      city: event.city, startsAt: event.startsAt.toISOString(), posterUrl: event.posterUrl, tierName: tier.name }
    const status: OperationsPass['status'] = ticket.status === 'CHECKED_IN' ? 'admitted' : ticket.status === 'VALID' ? 'valid' : ticket.status === 'REFUNDED' ? 'refunded' : ticket.status === 'TRANSFERRED' ? 'transferred' : 'voided'
    return { ...details, id: ticket.id, currency: tier.currency, priceCents: tier.priceCents, quantity: 1,
      totalCents: tier.priceCents, email: ticket.attendeeEmail || ticket.order.buyerEmail, name: ticket.attendeeName || '',
      createdAt: ticket.order.createdAt.toISOString(), passes: [{ ...details, id: ticket.id, bookingId: ticket.order.id,
        code: ticket.id, holderName: ticket.attendeeName || 'Unnamed attendee', status, admittedAt: ticket.checkedInAt?.toISOString() ?? null }] }
  }) ?? []
  const profile = { name: snapshot?.profile?.name || '', email: snapshot?.profile?.email || '', slug: snapshot?.profile?.organizerSlug || '', city: snapshot?.profile?.organizerCity || '' }
  return preview
    ? { ...data, preview, error: null, refresh: () => window.dispatchEvent(new Event(CHANGED)) }
    : { events, bookings, profile, preview, loaded: !query.isPending, error: query.error, refresh: () => { void query.refetch() } }

}

export function displayDate(value: string, timezone?: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date not set'
  try { return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short', ...(timezone ? { timeZone: timezone } : {}) }).format(date) }
  catch { return date.toLocaleString() }
}

export function downloadCsv(filename: string, rows: unknown[][]) {
  const escape = (value: unknown) => {
    let text = value == null ? '' : String(value)
    if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
  }
  const csv = '\uFEFF' + rows.map(row => row.map(escape).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
