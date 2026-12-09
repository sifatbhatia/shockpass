import Link from 'next/link'
import type { PricedTier } from '@/lib/format'
import { cityShort, formatEventDate, priceLine } from '@/lib/format'
import { StatusChip } from '@/components/site/StatusChip'

export type CardEvent = {
  slug: string
  title: string
  venueName: string
  city: string
  startsAt: Date | string
  timezone?: string
  posterUrl?: string | null
  status: string
  endsAt?: Date | string
  ticketTiers: PricedTier[]
}

type EventCardProps = {
  event: CardEvent
  priority?: boolean
}

function PosterArt({ event, priority = false }: EventCardProps) {
  if (!event.posterUrl) {
    return <span className="wc-card-empty">{event.title}</span>
  }
  return (
    <img
      src={event.posterUrl}
      alt={`${event.title} artwork`}
      width={900}
      height={1125}
      fetchPriority={priority ? 'high' : 'auto'}
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}

export function EventCard({ event, priority = false }: EventCardProps) {
  const href = `/events/${event.slug}`
  const price = priceLine(event)
  return (
    <Link href={href} className="wc-card">
      <span className="wc-card-art">
        <PosterArt event={event} priority={priority} />
      </span>
      <span className="wc-card-body">
        <span className="wc-card-date">
          {formatEventDate(event.startsAt, event.timezone, true)}
        </span>
        <span className="wc-card-title">{event.title}</span>
        <span className="wc-card-venue">
          {event.venueName}, {cityShort(event.city)}
        </span>
        <span className="wc-card-foot">
          {price ? <span className="wc-card-price">{price}</span> : null}
          <StatusChip event={event} />
        </span>
      </span>
    </Link>
  )
}
