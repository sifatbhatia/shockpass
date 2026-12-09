'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { ButtonLink } from '@/components/sifui/Button'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { trpc } from '@/trpc/client'
import { formatEventDate, formatEventTime } from '@/lib/format'

function statusNote(status: string): string {
  if (status === 'CHECKED_IN') return ' - Checked in'
  if (status === 'VALID') return ''
  return ` - ${status.charAt(0)}${status.slice(1).toLowerCase()}`
}

function WalletContents() {
  const params = useSearchParams()
  const access = params.get('access')
  const { status } = useSession()
  const guest = trpc.order.getByAccessToken.useQuery({ token: access || '' }, { enabled: !!access })
  const account = trpc.wallet.getTickets.useInfiniteQuery({ limit: 50 }, { enabled: !access && status === 'authenticated', getNextPageParam: (last) => last.nextCursor })
  const tickets = account.data?.pages.flatMap((page) => page.tickets) || []
  const error = access ? guest.error : account.error
  const loading = access ? guest.isLoading : status === 'loading' || account.isLoading

  if (!access && status === 'unauthenticated') {
    return (
      <div className="ww-empty">
        <h2>Sign in to see your tickets</h2>
        <p>Or use the private wallet link from your booking receipt.</p>
        <ButtonLink href="/auth?callbackUrl=%2Fwallet" variant="primary">sign in</ButtonLink>
      </div>
    )
  }
  if (error) {
    return (
      <div className="ww-empty">
        <h2>Wallet unavailable</h2>
        <p role="alert">{error.message}</p>
        <button className="sf-button sf-button--secondary" onClick={() => (access ? guest.refetch() : account.refetch())}>Retry</button>
      </div>
    )
  }
  if (loading) return <p role="status">Loading tickets…</p>

  if (access && guest.data) {
    const data = guest.data
    const dateLine = `${formatEventDate(data.event.startsAt, undefined, true)} at ${formatEventTime(data.event.startsAt)}`
    return (
      <div className="ww-list">
        {data.tickets.map((ticket, index) => (
          <div className="ww-row" key={ticket.id}>
            <img src={data.event.posterUrl} alt="" width="64" height="88" />
            <div>
              <h2>{data.event.title}</h2>
              <p>{dateLine}</p>
              <p>{data.event.venueName} - {ticket.attendeeName || data.ticketTier.name || `Ticket ${index + 1}`}{statusNote(ticket.status)}</p>
            </div>
            <ButtonLink href={`/tickets/${encodeURIComponent(ticket.id)}?access=${encodeURIComponent(access)}`} variant="secondary">
              view ticket
            </ButtonLink>
          </div>
        ))}
      </div>
    )
  }

  if (!tickets.length) {
    return (
      <div className="ww-empty">
        <h2>No tickets yet</h2>
        <p>Tickets you buy appear here.</p>
        <ButtonLink href="/events" variant="primary">find an event</ButtonLink>
      </div>
    )
  }
  return (
    <>
      <div className="ww-list">
        {tickets.map((ticket) => {
          const dateLine = `${formatEventDate(ticket.event.startsAt, ticket.event.timezone, true)} at ${formatEventTime(ticket.event.startsAt, ticket.event.timezone)}`
          return (
            <div className="ww-row" key={ticket.id}>
              <img src={ticket.event.posterUrl} alt="" width="64" height="88" />
              <div>
                <h2>{ticket.event.title}</h2>
                <p>{dateLine}</p>
                <p>{ticket.event.venueName} - {ticket.ticketTier.name}{statusNote(ticket.status)}</p>
              </div>
              <Link className="sf-button sf-button--secondary" href={`/tickets/${ticket.id}`}>
                View ticket
              </Link>
            </div>
          )
        })}
      </div>
      {account.hasNextPage && (
        <button className="sf-button sf-button--secondary" disabled={account.isFetchingNextPage} onClick={() => account.fetchNextPage()}>
          {account.isFetchingNextPage ? 'Loading…' : 'Load more'}
        </button>
      )}
    </>
  )
}

export function DatabaseWallet() {
  return (
    <Suspense fallback={<p role="status">Loading tickets…</p>}>
      <WalletContents />
    </Suspense>
  )
}
