'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

export type DeskTier = {
  id: string; eventId?: string; name: string; description?: string | null
  priceCents: number; currency: string; quantityTotal: number; quantitySold: number
  maxPerOrder?: number; status?: string; salesStartAt?: Date | string | null; salesEndAt?: Date | string | null
}
export type DeskEvent = {
  id: string; slug: string; title: string; subtitle?: string | null; description?: string
  posterUrl?: string | null; venueName: string; venueAddress?: string; city: string
  startsAt: Date | string; endsAt?: Date | string; timezone?: string; status: string
  organizer?: { name: string | null }; ticketTiers: DeskTier[]
}
export function eventDate(value: Date | string, timezone?: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZone: timezone, timeZoneName: 'short',
  }).format(new Date(value))
}
export { tierAvailable, eventStatus } from '@/lib/ticket-availability'
export function Poster({ event, className = '' }: { event: Pick<DeskEvent, 'posterUrl' | 'title'>; className?: string }) {
  return event.posterUrl ? <img src={event.posterUrl} alt={`${event.title} poster`} className={`wca-poster ${className}`} /> : <div className={`wca-poster wca-no-poster ${className}`}>{event.title}</div>
}
export function DeskState({ title, children, retry, back = '/events' }: { title: string; children?: ReactNode; retry?: () => void; back?: string }) {
  return <section className="wc-wrap wc-page wca-state" aria-live="polite"><h1 className="wca-heading">{title}</h1>{children && <p className="wc-muted">{children}</p>}<div className="wc-actions">{retry && <button className="sf-button sf-button--secondary" onClick={retry}>Try again</button>}<Link className="sf-button sf-button--ghost" href={back}>Back to events</Link></div></section>
}
