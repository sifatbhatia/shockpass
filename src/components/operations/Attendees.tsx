'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/sifui/Button'
import { MissingEvent, OperationsFrame } from './Frame'
import { downloadCsv, useOperationsData } from './local-store'
import { formatEventDate, formatEventTime } from '@/lib/format'

export function PreviewAttendees({ id }: { id: string }) {
  const { events, bookings, loaded, preview, error, refresh } = useOperationsData(id)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [receipt, setReceipt] = useState('')
  const event = events.find((e) => e.id === id)

  if (error) {
    return (
      <OperationsFrame title="Guests">
        <p role="alert">{error.message}</p>
        <button className="sf-button sf-button--secondary" onClick={refresh}>Try again</button>
      </OperationsFrame>
    )
  }
  if (!loaded) {
    return (
      <OperationsFrame title="Guests">
        <p role="status">Loading guests…</p>
      </OperationsFrame>
    )
  }
  if (!event) return <MissingEvent />

  const rows = bookings.filter((b) => b.eventId === id).flatMap((b) => b.passes.map((pass) => ({ pass, email: b.email, bookedAt: b.createdAt })))
  const visible = rows.filter(
    (r) =>
      (status === 'all' || (status === 'admitted' ? r.pass.status === 'admitted' : r.pass.status !== 'admitted')) &&
      [r.pass.holderName, r.email, r.pass.code, r.pass.tierName].some((s) => s.toLowerCase().includes(search.toLowerCase())),
  )

  const exportRows = () => {
    downloadCsv(`willcall-guests-${id}.csv`, [
      ['passId', 'holderName', 'email', 'ticketTier', 'status', 'admittedAt', 'bookedAt'],
      ...visible.map((r) => [r.pass.id, r.pass.holderName, r.email, r.pass.tierName, r.pass.status, r.pass.admittedAt, r.bookedAt]),
    ])
    setReceipt(`Exported ${visible.length} ${visible.length === 1 ? 'guest' : 'guests'}.`)
  }

  const dateLine = `${formatEventDate(event.startsAt, event.timezone, true)} at ${formatEventTime(event.startsAt, event.timezone)}`

  return (
    <OperationsFrame
      title="Guests"
      lead={`${event.title} - ${dateLine}`}
      links={[
        { href: '/dashboard', label: 'Dashboard' },
        { href: `/dashboard/events/${event.id}`, label: 'Manage' },
        { href: `/dashboard/events/${event.id}/check-in`, label: 'Check in' },
      ]}
      actions={
        <Button variant="secondary" disabled={!visible.length} onClick={exportRows} cap="download-01">
          export csv
        </Button>
      }
    >
      <div className="wco-filters">
        <input
          type="search"
          className="wco-search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setReceipt('') }}
          placeholder="Search guests"
          aria-label="Search guests"
        />
        <div className="wce-chips" role="group" aria-label="Filter by status">
          {[
            { value: 'all', label: 'All' },
            { value: 'admitted', label: 'Checked in' },
            { value: 'valid', label: 'Not yet' },
          ].map((option) => (
            <label key={option.value}>
              <input type="radio" name="guest-filter" value={option.value} checked={status === option.value} onChange={() => { setStatus(option.value); setReceipt('') }} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>
      {receipt && <p role="status" className="wc-muted">{receipt}</p>}
      {visible.length === 0 ? (
        <div className="ww-empty">
          <h2>{rows.length === 0 ? 'No guests yet' : 'No matching guests'}</h2>
          <p>{rows.length === 0 ? 'Guests appear here after a completed checkout.' : 'Try a different search or status.'}</p>
          {rows.length === 0 ? (
            <Link className="sf-button sf-button--primary" href={event.source === 'sample' || !preview ? `/events/${event.slug}` : '/events'}>View event</Link>
          ) : (
            <button className="sf-button sf-button--secondary" onClick={() => { setSearch(''); setStatus('all') }}>Clear filters</button>
          )}
        </div>
      ) : (
        <div className="wco-guest-list">
          {visible.map((r) => (
            <div className="wco-guest-row" key={r.pass.id}>
              <div className="wco-guest-main">
                <strong>{r.pass.holderName}</strong>
                <span>{r.email}</span>
              </div>
              <span className="wco-guest-tier">{r.pass.tierName}</span>
              <span className={`wc-chip wc-chip--${r.pass.status === 'admitted' ? 'sale' : 'muted'}`}>
                {r.pass.status === 'admitted' ? 'Checked in' : r.pass.status === 'valid' ? 'Not yet' : r.pass.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </OperationsFrame>
  )
}
