'use client'

import { useMemo, useState } from 'react'
import { trpc } from '@/trpc/client'
import { AppShell } from '@/components/AppShell'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { DEMO_EVENTS } from '@/lib/demo-events'
import { eventStatus } from '@/lib/ticket-availability'
import type { CardEvent } from '@/components/site/EventCard'
import { EventCard } from '@/components/site/EventCard'
import { Button } from '@/components/sifui/Button'
import { Segment } from '@/components/sifui/Choices'
import { Field, Input, Select } from '@/components/sifui/Fields'

type Filters = {
  search: string
  city: string
  status: string
}

const EMPTY: Filters = { search: '', city: '', status: 'all' }

function applyFilters(events: CardEvent[], filters: Filters) {
  const query = filters.search.trim().toLowerCase()
  return events
    .filter((event) => {
      if (query) {
        const haystack = [event.title, event.venueName, event.city]
          .filter(Boolean)
          .map((value) => String(value).toLowerCase())
        if (!haystack.some((value) => value.includes(query))) return false
      }
      if (filters.city && !event.city.toLowerCase().includes(filters.city.toLowerCase())) {
        return false
      }
      if (filters.status !== 'all' && eventStatus(event) !== filters.status) return false
      return true
    })
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    )
}

function EventResults({ events, filters }: { events: CardEvent[]; filters: Filters }) {
  const visible = applyFilters(events, filters)
  if (!visible.length) {
    return (
      <div className="wc-empty">
        <h2>No events match</h2>
        <p>Try another search, city or ticket status.</p>
      </div>
    )
  }
  return (
    <div className="wce-grid">
      {visible.map((event, index) => (
        <EventCard key={event.slug} event={event} priority={index < 3} />
      ))}
    </div>
  )
}

function LiveEvents({ filters }: { filters: Filters }) {
  const query = trpc.event.list.useInfiniteQuery(
    {
      limit: 20,
      search: filters.search.trim() || undefined,
      city: filters.city.trim() || undefined,
    },
    { getNextPageParam: (page) => page.nextCursor },
  )
  const events = query.data?.pages.flatMap((page) => page.events) ?? []
  // The legacy API substitutes demo records on database errors. Never present those as live inventory.
  const legacyFallback = events.some((event) => event.id.startsWith('demo_event_'))
  if (query.error || legacyFallback) {
    return (
      <div className="wc-empty" role="alert">
        <h2>Events unavailable</h2>
        <p>Please try again in a moment.</p>
        <Button variant="secondary" onClick={() => query.refetch()}>
          try again
        </Button>
      </div>
    )
  }
  if (query.isLoading) {
    return <p role="status">Loading events…</p>
  }
  return (
    <>
      <EventResults events={events} filters={filters} />
      {query.hasNextPage ? (
        <div className="wce-more">
          <Button
            variant="secondary"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            {query.isFetchingNextPage ? 'loading…' : 'load more events'}
          </Button>
        </div>
      ) : null}
    </>
  )
}

export default function EventsPage() {
  const isDemo = usePortfolioMode()
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const demoEvents = useMemo<CardEvent[]>(
    () => (isDemo ? (DEMO_EVENTS as unknown as CardEvent[]) : []),
    [isDemo],
  )
  const cities = useMemo(
    () => Array.from(new Set(demoEvents.map((event) => event.city))).sort(),
    [demoEvents],
  )
  const update = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))
  const hasComingSoon = useMemo(
    () => !isDemo || demoEvents.some((event) => eventStatus(event) === 'Coming soon'),
    [isDemo, demoEvents],
  )
  const statusValues = hasComingSoon
    ? ['all', 'On sale', 'Coming soon', 'Sold out']
    : ['all', 'On sale', 'Sold out']
  const statusOptions = statusValues.map((value) => ({
    value,
    label: value === 'all' ? 'all' : value.toLowerCase(),
  }))
  const dirty =
    filters.search !== '' || filters.city !== '' || filters.status !== 'all'

  return (
    <AppShell>
      <section className="wc-wrap wc-page">
        <header className="wce-head">
          <h1 className="wc-h1">Events</h1>
        </header>
        <div className="wce-filters">
          <Field id="event-search" label="search events">
            <Input
              id="event-search"
              type="search"
              value={filters.search}
              onChange={(e) => update('search', e.target.value)}
              placeholder="search events, artists, venues"
            />
          </Field>
          {isDemo && cities.length ? (
            <Select
              id="event-city"
              aria-label="filter by city"
              value={filters.city}
              onChange={(e) => update('city', e.target.value)}
              options={[
                { value: '', label: 'all cities' },
                ...cities.map((city) => ({ value: city, label: city.split(',')[0] })),
              ]}
            />
          ) : null}
          <Segment
            legend="ticket status"
            name="event-status"
            options={statusOptions}
            value={filters.status}
            onChange={(value) => update('status', value)}
          />
          {dirty ? (
            <button className="wce-clear" type="button" onClick={() => setFilters(EMPTY)}>
              clear
            </button>
          ) : null}
        </div>
        {isDemo ? (
          <EventResults events={demoEvents} filters={filters} />
        ) : (
          <LiveEvents filters={filters} />
        )}
      </section>
    </AppShell>
  )
}
