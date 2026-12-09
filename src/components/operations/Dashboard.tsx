'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ButtonLink } from '@/components/sifui/Button'
import { OperationsFrame } from './Frame'
import { useOperationsData, type OperationsEvent } from './local-store'
import { formatEventDate, formatEventTime } from '@/lib/format'

function eventStatus(event: OperationsEvent): string {
  if (event.status === 'CANCELLED') return 'Cancelled'
  if (event.status === 'COMPLETED' || new Date(event.endsAt).getTime() < Date.now()) return 'Ended'
  if (event.status === 'LIVE') return 'On sale'
  if (event.status === 'SCHEDULED') return 'Scheduled'
  if (event.status === 'DRAFT') return 'Draft'
  if (event.source === 'draft') return 'Draft'
  if (event.source === 'sample') return 'Sample'
  return 'Live'
}

function matchesFilter(event: OperationsEvent, filter: string): boolean {
  if (filter === 'all') return true
  const status = eventStatus(event).toLowerCase()
  if (filter === 'drafts') return status === 'draft'
  if (filter === 'live') return status !== 'draft'
  return true
}

function EventRow({ event, sold }: { event: OperationsEvent; sold: string }) {
  const status = eventStatus(event)
  const tone = status === 'On sale' || status === 'Live' ? 'sale' : status === 'Scheduled' ? 'soon' : 'muted'

  const dateLine = `${formatEventDate(event.startsAt, event.timezone, true)} at ${formatEventTime(event.startsAt, event.timezone)}`
  return (
    <div className="wco-event-row">
      <img src={event.posterUrl} alt="" width="56" height="76" />
      <div className="wco-event-row-main">
        <h2>
          <Link href={`/dashboard/events/${event.id}`}>{event.title}</Link>
        </h2>
        <p>{dateLine} - {event.venueName}, {event.city}</p>
        <p className="wco-event-row-sold">{sold}</p>
      </div>
      <span className={`wc-chip wc-chip--${tone}`}>{status}</span>
      <div className="wco-event-row-actions">
        <Link href={`/dashboard/events/${event.id}`} className="wco-text-btn">Manage</Link>
        <Link href={`/dashboard/events/${event.id}/check-in`} className="wco-text-btn">Check in</Link>
      </div>
    </div>
  )
}

export function PreviewDashboard() {
  const { events, bookings, loaded, profile, preview, error, refresh } = useOperationsData()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const visible = events.filter(
    (event) =>
      matchesFilter(event, filter) &&
      [event.title, event.venueName, event.city].some((value) => value.toLowerCase().includes(search.toLowerCase())),
  )

  function soldLine(event: OperationsEvent): string {
    if (!preview) {
      const total = event.tiers.reduce((sum, tier) => sum + tier.allocation, 0)
      return `Sold ${event.bookedCount ?? 0} of ${total}`
    }
    const passes = bookings.filter((b) => b.eventId === event.id).flatMap((b) => b.passes)
    const total = event.tiers.reduce((sum, tier) => sum + tier.allocation, 0)
    return `Sold ${passes.length} of ${total}`
  }

  return (
    <OperationsFrame
      title="Dashboard"
      lead={profile.name ? `${profile.name}, ${profile.city}` : undefined}
      links={[
        { href: '/dashboard/onboarding', label: 'Profile' },
        { href: '/wallet', label: 'My tickets' },
      ]}
      actions={
        <ButtonLink variant="primary" href="/dashboard/events/new" cap="plus">
          new event
        </ButtonLink>
      }
    >
      <div className="wco-filters">
        <input
          type="search"
          className="wco-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events"
          aria-label="Search events"
        />
        <div className="wce-chips" role="group" aria-label="Filter events">
          {[
            { value: 'all', label: 'All' },
            { value: 'drafts', label: 'Drafts' },
            { value: 'live', label: 'Live' },
          ].map((option) => (
            <label key={option.value}>
              <input type="radio" name="event-filter" value={option.value} checked={filter === option.value} onChange={() => setFilter(option.value)} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert">
          {error.message}{' '}
          <button className="sf-button sf-button--secondary" onClick={refresh}>Try again</button>
        </p>
      )}
      {!loaded ? (
        <p role="status" className="wc-muted">Loading events…</p>
      ) : error ? null : visible.length === 0 ? (
        <div className="ww-empty">
          <h2>{search || filter !== 'all' ? 'No matching events' : 'No events yet'}</h2>
          <p>{search || filter !== 'all' ? 'Try another search.' : 'Create your first event.'}</p>
          <ButtonLink variant="primary" href="/dashboard/events/new">new event</ButtonLink>
        </div>
      ) : (
        <div className="wco-event-list">
          {visible.map((event) => (
            <EventRow key={event.id} event={event} sold={soldLine(event)} />
          ))}
        </div>
      )}
    </OperationsFrame>
  )
}
