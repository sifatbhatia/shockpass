'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button, ButtonLink } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'
import { Stepper } from '@/components/sifui/Overlays'
import { AppShell } from '@/components/AppShell'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { getDemoEventBySlug } from '@/lib/demo-events'
import { trpc } from '@/trpc/client'
import { MotionStatus } from '@/components/motion/Motion'
import { DeskState, Poster, tierAvailable, type DeskEvent, type DeskTier } from '@/components/attendee/Desk'
import { formatEventDate, formatEventTime, formatMoney } from '@/lib/format'

type SaleState = 'on-sale' | 'coming-soon' | 'sold-out' | 'ended' | 'cancelled'

function saleState(event: DeskEvent): SaleState {
  if (event.status === 'CANCELLED') return 'cancelled'
  if (event.status === 'COMPLETED' || (event.endsAt && new Date(event.endsAt).getTime() < Date.now())) return 'ended'
  if (event.ticketTiers.every((tier) => tier.salesStartAt && new Date(tier.salesStartAt).getTime() > Date.now())) return 'coming-soon'
  if (event.status === 'SOLD_OUT' || event.ticketTiers.every((tier) => !tierAvailable(tier))) return 'sold-out'
  return 'on-sale'
}

function salesOpenDate(event: DeskEvent): string | null {
  const starts = event.ticketTiers
    .map((tier) => (tier.salesStartAt ? new Date(tier.salesStartAt).getTime() : 0))
    .filter((time) => time > Date.now())
  if (!starts.length) return null
  return formatEventDate(new Date(Math.min(...starts)).toISOString(), event.timezone)
}

function tierNote(tier: DeskTier, state: SaleState): { text: string; hot: boolean } | null {
  const left = tier.quantityTotal - tier.quantitySold
  if (tier.status === 'SOLD_OUT' || left <= 0) return { text: 'Sold out', hot: false }
  if (state !== 'on-sale') return null
  if (left <= 10) return { text: 'Few left', hot: true }
  return null
}

function Waitlist({ eventId }: { eventId: string }) {
  const [email, setEmail] = useState('')
  const mutation = trpc.waitlist.join.useMutation()
  return (
    <form
      className="sf-form wcd-waitlist"
      onSubmit={(e) => {
        e.preventDefault()
        mutation.mutate({ eventId, email: email.trim() })
      }}
    >
      <label className="sf-field">
        <span className="sf-field__label">Waitlist email</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <button className="sf-button sf-button--secondary" disabled={mutation.isPending}>
        {mutation.isPending ? 'Joining…' : 'Join waitlist'}
      </button>
      {mutation.error && (
        <p className="sf-field__error" role="alert">
          {mutation.error.message}
        </p>
      )}
      {mutation.data && (
        <p role="status">
          {mutation.data.alreadyJoined ? 'You are already on the waitlist.' : `You joined the waitlist at position ${mutation.data.entry.position}.`}
        </p>
      )}
    </form>
  )
}

function TierCard({ tier, state, selected, onSelect }: { tier: DeskTier; state: SaleState; selected: boolean; onSelect: () => void }) {
  const note = tierNote(tier, state)
  const soldOut = note?.text === 'Sold out'
  const disabled = state !== 'on-sale' || soldOut
  return (
    <label className={`wcd-tier${selected ? ' wcd-tier--selected' : ''}${disabled ? ' wcd-tier--disabled' : ''}`}>
      <input
        type="radio"
        name="ticket-tier"
        value={tier.id}
        checked={selected}
        disabled={disabled}
        onChange={onSelect}
        className="wcd-tier-input"
      />
      <span className="wcd-tier-name">{tier.name}</span>
      {note && <span className={`wcd-tier-note${note.hot ? ' wcd-tier-note--hot' : ''}`}>{note.text}</span>}
      <span className="wcd-tier-price">{formatMoney(tier.priceCents, tier.currency)}</span>
    </label>
  )
}

function QuantityStepper({ value, max, onChange }: { value: number; max: number; onChange: (next: number) => void }) {
  return (
    <div className="wcd-stepper">
      <Stepper label="tickets" value={value} min={1} max={max} onChange={onChange} />
    </div>
  )
}

function EventDetail({ event, preview }: { event: DeskEvent; preview: boolean }) {
  const [tierId, setTierId] = useState(event.ticketTiers.find(tierAvailable)?.id || '')
  const [quantity, setQuantity] = useState(1)
  const [shareMessage, setShareMessage] = useState('')
  const tier = event.ticketTiers.find((item) => item.id === tierId)
  const state = saleState(event)
  const onSale = state === 'on-sale'
  const max = tier ? Math.max(1, Math.min(10, tier.maxPerOrder ?? 10, tier.quantityTotal - tier.quantitySold)) : 1
  const canContinue = onSale && !!tier && tierAvailable(tier) && quantity >= 1 && quantity <= max
  const dateLine = `${formatEventDate(event.startsAt, event.timezone, true)} at ${formatEventTime(event.startsAt, event.timezone)}`
  const placeLine = `${event.venueName}, ${event.city}`

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: event.title, url: window.location.href })
      else {
        await navigator.clipboard.writeText(window.location.href)
        setShareMessage('Link copied.')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setShareMessage('Copy unavailable. Share the link from your address bar.')
      }
    }
  }

  return (
    <section className="wc-wrap wc-page wcd-page">
      <Link className="wcd-back" href="/events">
        <Icon name="arrow-left" />
        all events
      </Link>
      <div className="wcd-grid">
        <div className="wcd-art">
          <Poster event={event} className="wcd-poster" />
        </div>
        <div className="wcd-body">
          <h1 className="wcd-title">{event.title}</h1>
          {event.subtitle && <p className="wcd-subtitle">{event.subtitle}</p>}
          <p className="wcd-meta">
            {dateLine}
          </p>
          <p className="wcd-meta">
            {placeLine}
          </p>

          <h2 className="wcd-h2">Tickets</h2>
          {onSale ? (
            <>
              <div className="wcd-tiers">
                {event.ticketTiers.map((item) => (
                  <TierCard
                    key={item.id}
                    tier={item}
                    state={state}
                    selected={tierId === item.id}
                    onSelect={() => {
                      setTierId(item.id)
                      setQuantity(1)
                    }}
                  />
                ))}
              </div>
              {tier && (
                <div className="wcd-order-row">
                  <QuantityStepper value={quantity} max={max} onChange={setQuantity} />
                  <span className="wcd-total">{formatMoney(tier.priceCents * quantity, tier.currency)}</span>
                </div>
              )}
              <div className="wcd-cta-bar">
                {canContinue ? (
                  <ButtonLink
                    variant="primary"
                    className="wcd-cta"
                    cap="arrow-right"
                    href={`/events/${event.slug}/checkout?tier=${encodeURIComponent(tierId)}&qty=${quantity}`}
                  >
                    get tickets
                  </ButtonLink>
                ) : (
                  <Button variant="primary" className="wcd-cta" cap="arrow-right" disabled>
                    get tickets
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p className="wcd-calm">
              {state === 'ended' && 'This event has ended. '}
              {state === 'cancelled' && 'This event has been cancelled. '}
              {state === 'sold-out' && 'Tickets for this event are sold out. '}
              {state === 'coming-soon' &&
                `Tickets are not on sale yet${salesOpenDate(event) ? `. Sales open ${salesOpenDate(event)}` : ''}. `}
              <Link href="/events" className="wcd-calm-link">
                see upcoming events
              </Link>
            </p>
          )}
          {!preview && onSale && event.ticketTiers.some((item) => !tierAvailable(item)) && <Waitlist eventId={event.id} />}

          {event.description && (
            <>
              <h2 className="wcd-h2">About</h2>
              <p className="wcd-about">{event.description}</p>
            </>
          )}
          <div className="wcd-share">
            <Button variant="secondary" onClick={share} cap="copy-01">
              copy link
            </Button>
            <MotionStatus>{shareMessage}</MotionStatus>
          </div>
        </div>
      </div>
    </section>
  )
}

function LiveEvent({ slug }: { slug: string }) {
  const query = trpc.event.getBySlug.useQuery({ slug })
  if (query.isLoading) return <DeskState title="Loading event…" />
  if (query.error || query.data?.id.startsWith('demo_event_')) {
    return (
      <DeskState title="Live event unavailable" retry={() => query.refetch()}>
        {query.error?.message || 'The server returned a preview record. Enable local preview to view this sample event.'}
      </DeskState>
    )
  }
  if (!query.data) return <DeskState title="Event not found">Return to the programme to choose another event.</DeskState>
  return <EventDetail key={query.data.id} event={query.data} preview={false} />
}

export default function EventPage() {
  const { slug } = useParams<{ slug: string }>()
  const isDemo = usePortfolioMode()
  const event = isDemo ? getDemoEventBySlug(slug) : null
  return (
    <AppShell>
      {isDemo ? (
        event ? (
          <EventDetail key={event.id} event={event} preview />
        ) : (
          <DeskState title="Preview event not found" />
        )
      ) : (
        <LiveEvent slug={slug} />
      )}
    </AppShell>
  )
}
