import Link from 'next/link'
import type { CardEvent } from '@/components/site/EventCard'
import { EventCard } from '@/components/site/EventCard'
import { StatusChip } from '@/components/site/StatusChip'
import { ButtonLink } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'
import { cityShort, formatEventDate, formatEventTime } from '@/lib/format'

type LandingProps = {
  events: CardEvent[]
  loadError?: boolean
}

function HeroArt({ event }: { event: CardEvent }) {
  const afterHours = event.posterUrl === '/posters/after-hours-poster.webp'
  if (!event.posterUrl) {
    return <div className="wc-hero-empty">{event.title}</div>
  }
  return (
    <picture>
      {afterHours ? (
        <source media="(max-width: 600px)" srcSet="/posters/after-hours-mobile.webp" />
      ) : null}
      <img
        src={afterHours ? '/posters/after-hours.webp' : event.posterUrl}
        alt={`${event.title} artwork`}
        width={afterHours ? 1536 : 900}
        height={afterHours ? 1024 : 1200}
        fetchPriority="high"
        className={afterHours ? 'wc-hero-img wc-hero-img--wide' : 'wc-hero-img'}
      />
    </picture>
  )
}

function Hero({ event }: { event: CardEvent }) {
  const href = `/events/${event.slug}`
  return (
    <section className="wc-hero wc-tear-bottom">
      <span className="wc-notch wc-notch--l" aria-hidden="true" />
      <span className="wc-notch wc-notch--r" aria-hidden="true" />
      <div className="wc-wrap wc-hero-inner">
        <div className="wc-hero-copy">
          <h1>Tickets without the runaround</h1>
          <p className="wc-hero-sub">
            Buy in a few taps and keep your tickets in your wallet.
          </p>
          <div className="wc-hero-actions">
            <ButtonLink href={href} variant="primary" cap="arrow-right" ariaLabel={`Get tickets for ${event.title}`}>
              get tickets
            </ButtonLink>
            <StatusChip event={event} />
          </div>
        </div>
        <div className="wc-ticket wc-hero-card">
          <a href={href} className="wc-hero-art" aria-label={`View ${event.title}`} tabIndex={-1}>
            <HeroArt event={event} />
          </a>
          <div className="wc-tear wc-tear--inline" aria-hidden="true" />
          <div className="wc-hero-caption">
            <p>
              {formatEventDate(event.startsAt, event.timezone, true)},{' '}
              {formatEventTime(event.startsAt, event.timezone)}
            </p>
            <p>
              {event.venueName}, {cityShort(event.city)}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Find a show', body: 'Browse by city and date.' },
  { title: 'Get your tickets', body: 'Pick a ticket type and check out as a guest.' },
  { title: 'Walk in', body: 'Your ticket lives in your wallet. Show the code at the door.' },
]

function HowItWorks() {
  return (
    <section className="wc-how" aria-labelledby="how-title">
      <div className="wc-wrap">
        <h2 className="wc-h2" id="how-title">How it works</h2>
        <ol className="wc-how-steps">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="wc-how-num" aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const STUBS = [
  { name: 'Early Bird', price: '$35' },
  { name: 'General', price: '$45' },
  { name: 'VIP', price: '$85' },
]

function Organizers() {
  return (
    <section className="wc-org" aria-labelledby="org-title">
      <div className="wc-wrap wc-org-inner">
        <div className="wc-org-copy">
          <h2 className="wc-h2" id="org-title">Running a show?</h2>
          <p>Publish an event and check people in at the door.</p>
          <ButtonLink href="/organizers" variant="paper" cap="arrow-right">for organizers</ButtonLink>
        </div>
        <div className="wc-org-stubs" aria-hidden="true">
          {STUBS.map((stub) => (
            <div key={stub.name} className="wc-stub">
              <span className="wc-notch wc-notch--l" />
              <span className="wc-notch wc-notch--r" />
              <div className="wc-stub-main">
                <span className="wc-stub-name">{stub.name}</span>
                <span className="wc-stub-price">{stub.price}</span>
              </div>
              <div className="wc-stub-tear" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Landing({ events, loadError = false }: LandingProps) {
  if (loadError) {
    return (
      <div className="wc-wrap wc-page">
        <div className="wc-empty">
          <h1>Events unavailable</h1>
          <p>Please try again in a moment.</p>
          <ButtonLink href="/" variant="secondary">try again</ButtonLink>
        </div>
      </div>
    )
  }
  const [featured] = events
  if (!featured) {
    return (
      <div className="wc-wrap wc-page">
        <div className="wc-empty">
          <h1>No events scheduled</h1>
          <p>New nights appear here as organizers publish them.</p>
        </div>
      </div>
    )
  }
  return (
    <>
      <Hero event={featured} />
      <section className="wc-whatson" aria-labelledby="whatson-title">
        <div className="wc-wrap">
          <div className="wc-whatson-head">
            <h2 className="wc-h2" id="whatson-title">What&rsquo;s on</h2>
            <Link className="wc-rail-more" href="/events">
              see all events <Icon name="arrow-right" />
            </Link>
          </div>
          <div className="wc-whatson-grid">
            {events.map((event, index) => (
              <EventCard key={event.slug} event={event} priority={index < 3} />
            ))}
          </div>
        </div>
      </section>
      <HowItWorks />
      <Organizers />
    </>
  )
}
