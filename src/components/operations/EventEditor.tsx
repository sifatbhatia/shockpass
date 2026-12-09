'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Icon } from '@/components/sifui/Icon'
import { trpc } from '@/trpc/client'
import { DEMO_EVENTS } from '@/lib/demo-events'
import { MotionStatus } from '@/components/motion/Motion'
import { Field, OperationsFrame, MissingEvent } from './Frame'
import { displayDate, saveOperationsEvent, useOperationsData, type OperationsEvent, type OperationsTier } from './local-store'
import { formatEventDate, formatEventTime } from '@/lib/format'

function localDate(value: string) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function emptyEvent(): OperationsEvent {
  return {
    id: '', slug: '', title: '', description: '', posterUrl: DEMO_EVENTS[0]?.posterUrl ?? '',
    venueName: '', venueAddress: '', city: '', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    startsAt: '', endsAt: '', capacity: 100, source: 'draft',
    tiers: [{ id: 'draft-tier-1', name: 'General admission', priceCents: 0, currency: 'USD', allocation: 100, maxPerOrder: 4 }],
  }
}

function TierRow({ tier, index, booked, canRemove, onEdit, onRemove }: {
  tier: OperationsTier
  index: number
  booked: number
  canRemove: boolean
  onEdit: (values: Partial<OperationsTier>) => void
  onRemove: () => void
}) {
  return (
    <div className="wco-tier-row">
      <div className="wco-tier-grid">
        <Field label="Name">
          <input required minLength={2} maxLength={100} value={tier.name} readOnly={booked > 0} onChange={(e) => onEdit({ name: e.target.value })} aria-label={`Ticket ${index + 1} name`} />
        </Field>
        <Field label={`Price (${tier.currency})`}>
          <input required type="number" step="0.01" min={0} value={tier.priceCents / 100} onChange={(e) => onEdit({ priceCents: Math.round(Number(e.target.value) * 100) })} aria-label={`Ticket ${index + 1} price`} />
        </Field>
        <Field label="Currency">
          <select value={tier.currency} onChange={(e) => onEdit({ currency: e.target.value })} aria-label={`Ticket ${index + 1} currency`}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </Field>
        <Field label="Allocation">
          <input required type="number" min={Math.max(1, booked)} step={1} value={tier.allocation} onChange={(e) => onEdit({ allocation: Number(e.target.value) })} aria-label={`Ticket ${index + 1} allocation`} />
        </Field>
        <Field label="Per order">
          <input required type="number" min={1} max={tier.allocation} step={1} value={tier.maxPerOrder} onChange={(e) => onEdit({ maxPerOrder: Number(e.target.value) })} aria-label={`Ticket ${index + 1} per-order limit`} />
        </Field>
        <button type="button" className="wco-icon-btn" disabled={!canRemove} onClick={onRemove} aria-label={`Remove ticket ${index + 1}`}>
          <Icon name="x-close" />
        </button>
      </div>
      {booked > 0 && <p className="wco-tier-note">{booked} already issued. The name is locked and the allocation cannot go below this count.</p>}
    </div>
  )
}

function EventEditor({ event, onSaved }: { event?: OperationsEvent; onSaved?: (event: OperationsEvent) => void }) {
  const router = useRouter()
  const { bookings, preview, refresh } = useOperationsData(event?.id)
  const saveRemote = trpc.event.saveWorkspace.useMutation()
  const utils = trpc.useUtils()
  const [form, setForm] = useState<OperationsEvent>(() => event ?? emptyEvent())
  const [start, setStart] = useState(() => localDate(event?.startsAt ?? ''))
  const [end, setEnd] = useState(() => localDate(event?.endsAt ?? ''))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const allocation = form.tiers.reduce((sum, tier) => sum + tier.allocation, 0)
  const bookedMinimum = (id: string) => {
    if (!preview) return event?.tiers.find((tier) => tier.id === id)?.quantitySold ?? 0
    const name = DEMO_EVENTS.find((e) => e.id === event?.id)?.ticketTiers.find((t) => t.id === id)?.name ?? event?.tiers.find((t) => t.id === id)?.name
    return bookings.filter((b) => b.eventId === event?.id && b.tierName === name).reduce((n, b) => n + b.quantity, 0)
  }
  const edit = <K extends keyof OperationsEvent>(key: K, value: OperationsEvent[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setMessage('')
    setError('')
  }
  const editTier = (id: string, values: Partial<OperationsTier>) => edit('tiers', form.tiers.map((t) => (t.id === id ? { ...t, ...values } : t)))

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!form.title.trim() || form.title.trim().length < 3 || form.description.trim().length < 10) {
      setError('Enter a title of at least 3 characters and a description of at least 10 characters.')
      return
    }
    if (!Number.isFinite(Date.parse(start)) || !Number.isFinite(Date.parse(end)) || new Date(end) <= new Date(start)) {
      setError('The event end must be after the start.')
      return
    }
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: form.timezone })
    } catch {
      setError('Enter a valid IANA timezone, such as America/New_York.')
      return
    }
    if (!Number.isInteger(form.capacity) || form.capacity < 1 || allocation > form.capacity) {
      setError('Ticket allocations cannot exceed venue capacity. Increase capacity or reduce an allocation.')
      return
    }
    if (form.tiers.some((t) => !t.name.trim() || !Number.isInteger(t.allocation) || t.allocation < Math.max(1, bookedMinimum(t.id)) || !Number.isInteger(t.priceCents) || t.priceCents < 0 || !Number.isInteger(t.maxPerOrder) || t.maxPerOrder < 1 || t.maxPerOrder > t.allocation)) {
      setError('Each ticket needs a name, a non-negative price and a whole-number allocation. Allocations must cover issued tickets; order limits cannot exceed an allocation.')
      return
    }
    if (new Set(form.tiers.map((t) => t.name.trim().toLowerCase())).size !== form.tiers.length) {
      setError('Use a distinct name for each ticket tier.')
      return
    }
    if (form.posterUrl && !form.posterUrl.startsWith('/assets/') && !form.posterUrl.startsWith('/posters/') && !/^https?:\/\//.test(form.posterUrl)) {
      setError('Use an image from the sample collection or an http/https image URL.')
      return
    }
    try {
      if (!preview) {
        const saved = await saveRemote.mutateAsync({
          id: form.id || undefined, title: form.title.trim(), description: form.description.trim(), posterUrl: form.posterUrl,
          venueName: form.venueName, venueAddress: form.venueAddress, city: form.city, timezone: form.timezone,
          startsAt: new Date(start), endsAt: new Date(end), capacity: form.capacity,
          tiers: form.tiers.map((tier) => ({
            id: tier.id, name: tier.name.trim(), priceCents: tier.priceCents,
            currency: tier.currency as 'USD' | 'EUR' | 'GBP', allocation: tier.allocation, maxPerOrder: tier.maxPerOrder,
          })),
        })
        const next: OperationsEvent = {
          ...form, id: saved.id, slug: saved.slug, source: 'database', status: saved.status,
          startsAt: saved.startsAt.toISOString(), endsAt: saved.endsAt.toISOString(), savedAt: saved.updatedAt.toISOString(),
          tiers: saved.ticketTiers.map((tier) => ({
            id: tier.id, name: tier.name, priceCents: tier.priceCents, currency: tier.currency,
            allocation: tier.quantityTotal, maxPerOrder: tier.maxPerOrder, quantitySold: tier.quantitySold, status: tier.status,
          })),
        }
        setForm(next)
        setMessage('Saved.')
        onSaved?.(next)
        await utils.organizer.workspace.invalidate()
        await utils.event.invalidate()
        refresh()
        if (!event) router.push(`/dashboard/events/${next.id}`)
        return
      }
      const id = form.id || `local_event_${crypto.randomUUID()}`
      const next = saveOperationsEvent({ ...form, id, slug: form.slug || `local-${id}`, startsAt: new Date(start).toISOString(), endsAt: new Date(end).toISOString() })
      setForm(next)
      setMessage('Saved.')
      onSaved?.(next)
      if (!event) router.push(`/dashboard/events/${next.id}`)
    } catch (cause) {
      setError(preview ? 'Could not save. Browser storage may be blocked or full. Your edits are still here.' : cause instanceof Error ? cause.message : 'Database save failed. Your edits are still here.')
    }
  }

  return (
    <form className="sf-form wco-event-form" onSubmit={save} onChange={() => { setMessage(''); setError('') }}>
      <div className="wco-editor-grid">
        <div className="wco-editor-fields">
          <section className="wco-section">
            <h2>Details</h2>
            <div className="sf-field-grid">
              <Field label="Event title">
                <input required minLength={3} maxLength={200} value={form.title} onChange={(e) => edit('title', e.target.value)} placeholder="Name your event" />
              </Field>
              <Field label="Capacity" hint="Total people your venue can hold.">
                <input required type="number" min={1} step={1} value={form.capacity} onChange={(e) => edit('capacity', Number(e.target.value))} />
              </Field>
            </div>
            <Field label="Description">
              <textarea required minLength={10} value={form.description} onChange={(e) => edit('description', e.target.value)} placeholder="Lineup, format and what guests need to know" />
            </Field>
          </section>
          <section className="wco-section">
            <h2>Date and place</h2>
            <div className="sf-field-grid">
              <Field label="Venue">
                <input required minLength={2} value={form.venueName} onChange={(e) => edit('venueName', e.target.value)} />
              </Field>
              <Field label="City">
                <input required minLength={2} value={form.city} onChange={(e) => edit('city', e.target.value)} />
              </Field>
            </div>
            <Field label="Venue address">
              <input required minLength={5} value={form.venueAddress} onChange={(e) => edit('venueAddress', e.target.value)} />
            </Field>
            <div className="sf-field-grid">
              <Field label="Starts" hint="Your device's local time.">
                <input required type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
              </Field>
              <Field label="Ends" hint="Your device's local time.">
                <input required type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
              </Field>
            </div>
            <Field label="Display timezone" hint="IANA timezone, for example Europe/Berlin.">
              <input required value={form.timezone} onChange={(e) => edit('timezone', e.target.value)} />
            </Field>
          </section>
          <section className="wco-section">
            <h2>Artwork</h2>
            <Field label="Sample artwork">
              <select value={DEMO_EVENTS.some((e) => e.posterUrl === form.posterUrl) ? form.posterUrl : ''} onChange={(e) => { if (e.target.value) edit('posterUrl', e.target.value) }}>
                <option value="">Custom image URL</option>
                {DEMO_EVENTS.map((e) => (
                  <option key={e.id} value={e.posterUrl}>{e.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Poster image URL" hint="A local /assets/ or /posters/ path, or an http/https URL.">
              <input required value={form.posterUrl} onChange={(e) => edit('posterUrl', e.target.value)} />
            </Field>
          </section>
          <section className="wco-section">
            <div className="wco-section-head">
              <div>
                <h2>Tickets</h2>
                <p className="wc-muted">{allocation} allocated of {form.capacity} capacity.</p>
              </div>
              <button
                className="wco-icon-btn"
                type="button"
                aria-label="Add ticket type"
                onClick={() =>
                  edit('tiers', [
                    ...form.tiers,
                    {
                      id: `local_tier_${crypto.randomUUID()}`,
                      name: `Ticket ${form.tiers.length + 1}`,
                      priceCents: 0,
                      currency: form.tiers[0]?.currency ?? 'USD',
                      allocation: 1,
                      maxPerOrder: 1,
                    },
                  ])
                }
              >
                <Icon name="plus" />
              </button>
            </div>
            <div className="wco-tier-list">
              {form.tiers.map((tier, index) => (
                <TierRow
                  key={tier.id}
                  tier={tier}
                  index={index}
                  booked={bookedMinimum(tier.id)}
                  canRemove={form.tiers.length >= 2 && bookedMinimum(tier.id) === 0}
                  onEdit={(values) => editTier(tier.id, values)}
                  onRemove={() => edit('tiers', form.tiers.filter((t) => t.id !== tier.id))}
                />
              ))}
            </div>
          </section>
        </div>
        <aside className="wco-editor-aside">
          <img className="wco-poster" src={form.posterUrl || DEMO_EVENTS[0]?.posterUrl} alt="Selected event poster" />
          <h3>{form.title || 'Your next event'}</h3>
          <p className="wc-muted">{form.venueName || 'Venue not set'}{form.city ? `, ${form.city}` : ''}</p>
          <p className="wc-muted">{start ? displayDate(new Date(start).toISOString(), form.timezone) : 'Date not set'}</p>
        </aside>
      </div>
      <div className="wco-save-bar">
        <div>
          {error && <p role="alert" className="wco-hot">{error}</p>}
          <MotionStatus>{message}</MotionStatus>
        </div>
        <div className="wco-save-actions">
          <Link className="wco-text-btn" href={event?.slug ? `/events/${event.slug}` : '/events'}>Preview</Link>
          <button className="sf-button sf-button--primary" type="submit" disabled={saveRemote.isPending}>
            {saveRemote.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  )
}

export function PreviewNewEvent() {
  return (
    <OperationsFrame title="New event">
      <EventEditor />
    </OperationsFrame>
  )
}

export function PreviewEventWorkspace({ id }: { id: string }) {
  const { events, bookings, loaded, preview, error, refresh } = useOperationsData(id)
  const utils = trpc.useUtils()
  const publish = trpc.event.publish.useMutation()
  const live = trpc.event.goLive.useMutation()
  const sales = trpc.event.setTierSales.useMutation()
  const [actionError, setActionError] = useState('')
  const [acting, setActing] = useState(false)
  const [receipt, setReceipt] = useState('')
  const event = events.find((e) => e.id === id)

  const act = async (action: () => Promise<unknown>, message: string) => {
    setActing(true)
    setActionError('')
    setReceipt('')
    try {
      await action()
      await utils.organizer.workspace.invalidate()
      await utils.event.invalidate()
      await utils.ticket.invalidate()
      refresh()
      setReceipt(message)
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The server action failed')
    } finally {
      setActing(false)
    }
  }

  if (error) {
    return (
      <OperationsFrame title="Event">
        <p role="alert">{error.message}</p>
        <button className="sf-button sf-button--secondary" onClick={refresh}>Try again</button>
      </OperationsFrame>
    )
  }
  if (!loaded) {
    return (
      <OperationsFrame title="Event">
        <p role="status">Loading event…</p>
      </OperationsFrame>
    )
  }
  if (!event) return <MissingEvent />

  const passes = bookings.filter((b) => b.eventId === id).flatMap((b) => b.passes)
  const dateLine = `${formatEventDate(event.startsAt, event.timezone, true)} at ${formatEventTime(event.startsAt, event.timezone)}`
  const totalAllocation = event.tiers.reduce((sum, tier) => sum + tier.allocation, 0)

  return (
    <OperationsFrame
      title={event.title}
      lead={`${dateLine} - ${event.venueName}, ${event.city}`}
      links={[
        { href: '/dashboard', label: 'Dashboard' },
        { href: `/dashboard/events/${event.id}/attendees`, label: 'Guests' },
        { href: `/dashboard/events/${event.id}/check-in`, label: 'Check in' },
      ]}
      actions={
        <Link className="sf-button sf-button--primary" href={`/dashboard/events/${event.id}/check-in`}>
          Open check-in
        </Link>
      }
    >
      <p className="wco-lead">
        Sold {preview ? passes.length : event.bookedCount ?? 0} of {totalAllocation}
        {' - '}
        {preview ? passes.filter((p) => p.status === 'admitted').length : event.admittedCount ?? 0} admitted
      </p>
      {(event.source === 'sample' || !preview) && (
        <div className="wco-inline-actions">
          <Link className="wco-text-btn" href={`/events/${event.slug}`}>View public event</Link>
          <button
            className="wco-text-btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${window.location.origin}/events/${event.slug}`)
                setReceipt('Event link copied.')
              } catch {
                setReceipt('Could not access the clipboard. Open the public event and copy its URL.')
              }
            }}
          >
            Copy event link
          </button>
          <MotionStatus>{receipt}</MotionStatus>
        </div>
      )}
      {!preview && (
        <section className="wco-section">
          <div className="wco-section-head">
            <h2>Publishing</h2>
            <div className="sf-controls">
              {event.status === 'DRAFT' && (
                <button className="sf-button sf-button--primary" disabled={acting} onClick={() => act(() => publish.mutateAsync({ id }), 'Published to the public listing.')}>
                  Publish event
                </button>
              )}
              {event.status === 'SCHEDULED' && (
                <button className="sf-button sf-button--secondary" disabled={acting} onClick={() => act(() => live.mutateAsync({ id }), 'Event marked live.')}>
                  Go live
                </button>
              )}
            </div>
          </div>
          <div className="wco-tier-list">
            {event.tiers.map((tier) => (
              <div key={tier.id} className="wco-tier-row wco-tier-row--inline">
                <span>
                  {tier.name} - {(tier.status ?? '').replaceAll('_', ' ').toLowerCase()} - {tier.quantitySold ?? 0} of {tier.allocation} sold
                </span>
                <button
                  className="sf-button sf-button--secondary"
                  disabled={acting || event.status === 'CANCELLED' || event.status === 'COMPLETED'}
                  onClick={() => act(() => sales.mutateAsync({ eventId: id, tierId: tier.id, open: tier.status !== 'ON_SALE' }), tier.status === 'ON_SALE' ? 'Ticket sales closed.' : 'Ticket sales opened.')}
                >
                  {tier.status === 'ON_SALE' ? 'Close sales' : 'Open sales'}
                </button>
              </div>
            ))}
          </div>
          <MotionStatus>{receipt}</MotionStatus>
          {actionError && <p className="wco-hot" role="alert">{actionError}</p>}
        </section>
      )}
      <EventEditor key={event.id} event={event} />
    </OperationsFrame>
  )
}
