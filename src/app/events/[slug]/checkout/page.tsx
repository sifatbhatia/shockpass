'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Icon } from '@/components/sifui/Icon'
import { Stepper } from '@/components/sifui/Overlays'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { AppShell } from '@/components/AppShell'
import { usePortfolioMode, usePrototypeMode } from '@/components/PortfolioMode'
import { getDemoEventBySlug, type DemoEvent } from '@/lib/demo-events'
import { createPreviewBooking, getPreviewBookings, type PreviewBooking } from '@/lib/preview-store'
import { trpc } from '@/trpc/client'
import { DeskState, eventDate, Poster, tierAvailable, type DeskEvent, type DeskTier } from '@/components/attendee/Desk'
import { HoldTimer } from '@/components/StripeCheckoutForm'
import { formatMoney } from '@/lib/format'

type Buyer = { email: string; name: string; phone: string }

function BuyerFields({ buyer, setBuyer }: { buyer: Buyer; setBuyer: (buyer: Buyer) => void }) {
  return (
    <>
      <label className="sf-field">
        <span className="sf-field__label">name</span>
        <input name="name" required maxLength={150} autoComplete="name" value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
      </label>
      <label className="sf-field">
        <span className="sf-field__label">email</span>
        <input name="email" type="email" required maxLength={254} autoComplete="email" value={buyer.email} onChange={(e) => setBuyer({ ...buyer, email: e.target.value })} />
      </label>
    </>
  )
}

function Summary({ event, tier, quantity, subtotal, fees = 0, discount = 0, total, preview = false }: {
  event: DeskEvent
  tier: DeskTier
  quantity: number
  subtotal: number
  fees?: number
  discount?: number
  total: number
  preview?: boolean
}) {
  return (
    <aside className="wco2-summary">
      <div className="wco2-summary-event">
        <Poster event={event} />
        <div>
          <h2>{event.title}</h2>
          <p>{eventDate(event.startsAt, event.timezone)}</p>
          <p>{event.venueName}, {event.city}</p>
        </div>
      </div>
      <dl className="wco2-lines">
        <div>
          <dt>{tier.name} x {quantity}</dt>
          <dd>{formatMoney(subtotal, tier.currency)}</dd>
        </div>
        {!preview && (
          <div>
            <dt>Fees</dt>
            <dd>{formatMoney(fees, tier.currency)}</dd>
          </div>
        )}
        {discount > 0 && (
          <div>
            <dt>Discount</dt>
            <dd>-{formatMoney(discount, tier.currency)}</dd>
          </div>
        )}
        <div className="wco2-total">
          <dt>Total</dt>
          <dd>{formatMoney(total, tier.currency)}</dd>
        </div>
      </dl>
    </aside>
  )
}

function QuantityRow({ value, max, onChange }: { value: number; max: number; onChange: (next: number) => void; disabled?: boolean }) {
  return <Stepper label="tickets" value={value} min={1} max={max} onChange={onChange} />
}

function PreviewReceipt({ booking, event, tier }: { booking: PreviewBooking; event: DemoEvent; tier: DeskTier }) {
  return (
    <section className="wc-wrap wc-page">
      <h1 className="wc-h1">Your tickets are ready</h1>
      <div className="wco2-grid">
        <div>
          <p className="wco2-note">{booking.name} - {booking.email}</p>
          <div className="wau-actions">
            {booking.passes.map((pass, index) => (
              <Link className="sf-button sf-button--primary" key={pass.id} href={`/tickets/${encodeURIComponent(pass.id)}`}>
                {booking.passes.length > 1 ? `open ticket ${index + 1}` : 'open ticket'}
              </Link>
            ))}
            <Link className="sf-button sf-button--ghost" href="/wallet">go to my tickets</Link>
          </div>
        </div>
        <Summary event={event} tier={tier} quantity={booking.quantity} subtotal={booking.totalCents} total={booking.totalCents} preview />
      </div>
    </section>
  )
}

function PreviewCheckout({ event, tierId, initialQuantity }: { event: DemoEvent; tierId: string; initialQuantity: number }) {
  const [quantity, setQuantity] = useState(initialQuantity)
  const [buyer, setBuyer] = useState<Buyer>({ email: '', name: '', phone: '' })
  const [error, setError] = useState('')
  const [booking, setBooking] = useState<PreviewBooking | null>(null)
  const saving = useRef(false)
  const tier = event.ticketTiers.find((item) => item.id === tierId)
  if (!tier || !tierAvailable(tier) || event.status === 'SOLD_OUT') {
    return <DeskState title="Ticket selection unavailable" back={`/events/${event.slug}`}>Choose another ticket before continuing.</DeskState>
  }
  const max = Math.max(0, Math.min(10, tier.maxPerOrder, tier.quantityTotal - tier.quantitySold))
  if (quantity > max) {
    return <DeskState title="Too many tickets selected" back={`/events/${event.slug}`}>Return to the event and choose a quantity within this ticket&apos;s limit.</DeskState>
  }

  function save() {
    if (saving.current) return
    if (!buyer.name.trim()) { setError('Enter your full name.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email.trim())) { setError('Enter a valid email address.'); return }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > max || !tier) { setError('Choose an available ticket quantity.'); return }
    saving.current = true
    try {
      const saved = createPreviewBooking(event, tier.id, quantity, buyer.email.trim(), buyer.name.trim())
      const persisted = getPreviewBookings().find((item) => item.id === saved.id)
      if (!persisted || persisted.passes.length !== quantity) throw new Error('The booking could not be saved in this browser.')
      setBooking(persisted)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save the preview booking.')
      saving.current = false
    }
  }

  if (booking) return <PreviewReceipt booking={booking} event={event} tier={tier} />

  return (
    <section className="wc-wrap wc-page">
      <Link href={`/events/${event.slug}`} className="wco2-back">
        <Icon name="arrow-left" />
        change tickets
      </Link>
      <h1 className="wc-h1">Checkout</h1>
      <div className="wco2-grid">
        <form className="sf-form" onSubmit={(e) => { e.preventDefault(); save() }}>
          <BuyerFields buyer={buyer} setBuyer={setBuyer} />
          <label className="sf-field">
            <span className="sf-field__label">quantity</span>
            <QuantityRow value={quantity} max={max} onChange={setQuantity} />
          </label>
          <p className="wco2-note">No payment is taken.</p>
          {error && <p className="wco2-error" role="alert">{error}</p>}
          <button className="sf-button sf-button--primary">complete order</button>
        </form>
        <Summary event={event} tier={tier} quantity={quantity} subtotal={tier.priceCents * quantity} total={tier.priceCents * quantity} preview />
      </div>
    </section>
  )
}

function LivePayment({ onConfirmed, expiresAt }: { onConfirmed: (paymentIntentId: string) => Promise<void>; expiresAt: Date | null }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const disabled = !!expiresAt && now >= expiresAt.getTime()
  return (
    <div className="wco2-payment">
      <PaymentElement options={{ layout: 'tabs' }} />
      <button
        className="sf-button sf-button--primary"
        disabled={!stripe || !elements || busy || disabled}
        onClick={async () => {
          if (!stripe || !elements) return
          setBusy(true)
          setError('')
          try {
            const result = await stripe.confirmPayment({ elements, redirect: 'if_required' })
            if (result.error) setError(result.error.message || 'Payment could not be completed.')
            else if (result.paymentIntent?.status === 'succeeded') await onConfirmed(result.paymentIntent.id)
            else setError('Payment is not yet confirmed. Check the payment details before continuing.')
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Could not confirm payment.')
          } finally {
            setBusy(false)
          }
        }}
      >
        {busy ? 'confirming…' : 'complete order'}
      </button>
      {error && <p className="wco2-error" role="alert">{error}</p>}
    </div>
  )
}

function LiveCheckout({ slug, tierId, initialQuantity }: { slug: string; tierId: string; initialQuantity: number }) {
  const router = useRouter()
  const prototype = usePrototypeMode()
  const [quantity, setQuantity] = useState(initialQuantity)
  const [buyer, setBuyer] = useState<Buyer>({ email: '', name: '', phone: '' })
  const [promoInput, setPromoInput] = useState('')
  const [promoCode, setPromoCode] = useState('')
  const [error, setError] = useState('')
  const [order, setOrder] = useState<{ orderId: string; clientSecret: string; walletAccessToken: string; holdExpiresAt: Date | null } | null>(null)
  const [serverPreviewToken, setServerPreviewToken] = useState('')
  const [stripe] = useState(() => process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) : null)
  const eventQuery = trpc.event.getBySlug.useQuery({ slug })
  const tierQuery = trpc.ticket.getTier.useQuery({ id: tierId })
  const event = eventQuery.data
  const tier = tierQuery.data
  const fallback = !!event?.id.startsWith('demo_event_') || !!tier?.id.startsWith('demo_tier_')
  const validTier = !!event && !!tier && event.id === tier.eventId && !fallback
  const availability = trpc.ticket.checkAvailability.useQuery({ tierId, quantity }, { enabled: validTier })
  const pricing = trpc.order.previewPricing.useQuery({ eventId: event?.id || '', ticketTierId: tierId, quantity, promoCode: promoCode || undefined }, { enabled: validTier })
  const createOrder = trpc.order.create.useMutation()
  const confirmOrder = trpc.order.confirm.useMutation()
  const max = tier && availability.data ? Math.max(0, Math.min(10, tier.maxPerOrder, availability.data.available)) : 0

  if (eventQuery.error || tierQuery.error || availability.error || pricing.error || fallback) {
    return (
      <DeskState title="Checkout unavailable" back={`/events/${slug}`} retry={() => { eventQuery.refetch(); tierQuery.refetch(); if (validTier) { availability.refetch(); pricing.refetch() } }}>
        {eventQuery.error?.message || tierQuery.error?.message || availability.error?.message || pricing.error?.message || 'Live inventory is unavailable. Preview records cannot be purchased here.'}
      </DeskState>
    )
  }
  if (eventQuery.isLoading || tierQuery.isLoading || (validTier && (availability.isLoading || pricing.isLoading))) return <DeskState title="Loading checkout…" />
  if (!event || !tier || !validTier) return <DeskState title="Ticket does not belong to this event" back={`/events/${slug}`} />
  if (['CANCELLED', 'COMPLETED', 'SOLD_OUT'].includes(event.status) || !availability.data?.canPurchase || quantity > max) {
    return <DeskState title="Tickets are not available" back={`/events/${slug}`}>Return to the event to choose another ticket or quantity.</DeskState>
  }
  const price = pricing.data
  if (!price) return <DeskState title="Pricing unavailable" back={`/events/${slug}`} />

  async function start() {
    if (!event || !tier || createOrder.isPending || pricing.isFetching || availability.isFetching) return
    if (!buyer.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email.trim())) { setError('Enter a full name and valid email address.'); return }
    if (!prototype && !stripe && price!.totalCents > 0) { setError('Live payment is not configured. No order has been created.'); return }
    if (price!.promoError) { setError(price!.promoError); return }
    setError('')
    try {
      const result = await createOrder.mutateAsync({
        eventId: event.id,
        ticketTierId: tier.id,
        quantity,
        buyerEmail: buyer.email.trim(),
        buyerName: buyer.name.trim(),
        buyerPhone: buyer.phone.trim() || undefined,
        promoCode: promoCode || undefined,
      })
      if (result.demoCheckout) {
        if (prototype && result.walletAccessToken) { router.push(`/wallet?access=${encodeURIComponent(result.walletAccessToken)}`); return }
        setServerPreviewToken(result.walletAccessToken || '')
        setError('The server issued tickets without collecting payment. This was not a paid checkout.')
        return
      }
      if (!result.clientSecret || !result.walletAccessToken) throw new Error('The server did not provide payment details. No payment was taken.')
      setOrder({ orderId: result.orderId, clientSecret: result.clientSecret, walletAccessToken: result.walletAccessToken, holdExpiresAt: result.holdExpiresAt ? new Date(result.holdExpiresAt) : null })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to start checkout.')
    }
  }

  return (
    <section className="wc-wrap wc-page">
      <Link href={`/events/${slug}`} className="wco2-back">
        <Icon name="arrow-left" />
        change tickets
      </Link>
      <h1 className="wc-h1">Checkout</h1>
      <div className="wco2-grid">
        <div>
          {order ? (
            <>
              {order.holdExpiresAt && (
                <div className="wco2-holdchip">
                  <HoldTimer expiresAt={order.holdExpiresAt} />
                </div>
              )}
              {stripe && (
                <Elements stripe={stripe} options={{ clientSecret: order.clientSecret }}>
                  <LivePayment
                    expiresAt={order.holdExpiresAt}
                    onConfirmed={async (paymentIntentId) => {
                      await confirmOrder.mutateAsync({ orderId: order.orderId, paymentIntentId, walletAccessToken: order.walletAccessToken })
                      router.push(`/wallet?access=${encodeURIComponent(order.walletAccessToken)}`)
                    }}
                  />
                </Elements>
              )}
            </>
          ) : (
            <form className="sf-form" onSubmit={(e) => { e.preventDefault(); start() }}>
              <BuyerFields buyer={buyer} setBuyer={setBuyer} />
              <label className="sf-field">
                <span className="sf-field__label">phone <span className="sf-field__optional">optional</span></span>
                <input type="tel" autoComplete="tel" value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} />
              </label>
              <label className="sf-field">
                <span className="sf-field__label">quantity</span>
                <QuantityRow value={quantity} max={max} onChange={setQuantity} disabled={createOrder.isPending || !!serverPreviewToken} />
              </label>
              <div className="sf-field">
                <span className="sf-field__label">Promo code</span>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
                  <button type="button" className="sf-button sf-button--secondary" onClick={() => setPromoCode(promoInput.trim())}>
                    {promoCode ? 'Update' : 'Apply'}
                  </button>
                </div>
              </div>
              {price.promoError && <p className="sf-field__error" role="alert">{price.promoError}</p>}
              <button
                className="sf-button sf-button--primary"
                disabled={createOrder.isPending || pricing.isFetching || availability.isFetching || !!serverPreviewToken || !!price.promoError}
              >
                {createOrder.isPending ? 'Saving order…' : 'Complete order'}
              </button>
            </form>
          )}
          {error && <p className="wco2-error" role="alert">{error}</p>}
          {serverPreviewToken && (
            <Link href={`/wallet?access=${encodeURIComponent(serverPreviewToken)}`} className="sf-button sf-button--secondary">
              View tickets
            </Link>
          )}
        </div>
        <Summary event={event} tier={tier} quantity={quantity} preview={prototype} subtotal={price.subtotalCents} fees={price.feesCents} discount={price.discountCents} total={price.totalCents} />
      </div>
    </section>
  )
}

function CheckoutContent() {
  const { slug } = useParams<{ slug: string }>()
  const params = useSearchParams()
  const isDemo = usePortfolioMode()
  const tierId = params.get('tier') || ''
  const quantityRaw = params.get('qty') ?? '1'
  const quantity = /^\d+$/.test(quantityRaw) ? Number(quantityRaw) : NaN
  if (!tierId || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return <DeskState title="Choose your tickets first" back={`/events/${slug}`}>Select a ticket and a quantity from 1 to 10 on the event page.</DeskState>
  }
  if (isDemo) {
    const event = getDemoEventBySlug(slug)
    return event
      ? <PreviewCheckout key={`${slug}-${tierId}-${quantity}`} event={event} tierId={tierId} initialQuantity={quantity} />
      : <DeskState title="Preview event not found" />
  }
  return <LiveCheckout key={`${slug}-${tierId}-${quantity}`} slug={slug} tierId={tierId} initialQuantity={quantity} />
}

export default function CheckoutPage() {
  return (
    <AppShell>
      <Suspense fallback={<DeskState title="Loading checkout…" />}>
        <CheckoutContent />
      </Suspense>
    </AppShell>
  )
}
