'use client'

import { ButtonLink } from '@/components/sifui/Button'
import { getDemoEventBySlug } from '@/lib/demo-events'
import { useOperationsData } from './local-store'
import { formatEventDate, formatEventTime } from '@/lib/format'

export function PreviewWallet() {
  const { bookings, loaded } = useOperationsData()
  const passes = bookings.flatMap((booking) =>
    booking.passes
      .filter((pass) => pass.status === 'valid' || pass.status === 'admitted')
      .map((pass) => ({ pass, booking })),
  )
  if (!loaded) return <p role="status">Loading tickets…</p>
  if (!passes.length) {
    return (
      <div className="ww-empty">
        <h2>No tickets yet</h2>
        <p>Tickets you buy appear here.</p>
        <ButtonLink href="/events" variant="primary">find an event</ButtonLink>
      </div>
    )
  }
  return (
    <div className="ww-list">
      {passes.map(({ pass, booking }) => {
        const event = getDemoEventBySlug(pass.eventSlug)
        const dateLine = `${formatEventDate(pass.startsAt, event?.timezone, true)} at ${formatEventTime(pass.startsAt, event?.timezone)}`
        return (
          <div className="ww-row" key={pass.id}>
            <img src={booking.posterUrl} alt="" width="64" height="88" />
            <div>
              <h2>{pass.eventTitle}</h2>
              <p>{dateLine}</p>
              <p>{pass.venueName}, {pass.city}{pass.status === 'admitted' ? ' - Admitted' : ''}</p>
            </div>
            <ButtonLink href={`/tickets/${encodeURIComponent(pass.id)}`} variant="secondary">
              view ticket
            </ButtonLink>
          </div>
        )
      })}
    </div>
  )
}
