'use client'

import { Suspense, useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { ButtonLink } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'
import { QRCodeSVG } from 'qrcode.react'
import { AppShell } from '@/components/AppShell'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { findPreviewPass, getPreviewBookings, PREVIEW_UPDATED, type PreviewBooking, type PreviewPass } from '@/lib/preview-store'
import { getDemoEventBySlug } from '@/lib/demo-events'
import { trpc } from '@/trpc/client'
import { DeskState, Poster } from '@/components/attendee/Desk'
import { formatEventDate, formatEventTime } from '@/lib/format'

function BackLink({ accessToken }: { accessToken?: string | null }) {
  const href = accessToken ? `/wallet?access=${encodeURIComponent(accessToken)}` : '/wallet'
  return (
    <Link href={href} className="wcp-back">
      <Icon name="arrow-left" />
      back to my tickets
    </Link>
  )
}

function QrZone({ state, children, code, hint }: { state: string; children: React.ReactNode; code: string; hint?: string }) {
  return (
    <div className="wcp-qr">
      <p className="wcp-qr-state">{state.toLowerCase()}</p>
      {children}
      <p className="wcp-code">{code}</p>
      {hint && <p className="wcp-hint">{hint}</p>}
    </div>
  )
}

function PassCard({ art, title, dateLine, venueLine, holder, tierName, children }: {
  art: React.ReactNode
  title: string
  dateLine: string
  venueLine: string
  holder: string
  tierName: string
  children: React.ReactNode
}) {
  return (
    <div className="wcp-pass">
      {art}
      <div className="wcp-pass-body">
        <h1>{title}</h1>
        <p className="wcp-sub">{dateLine}</p>
        <p className="wcp-sub">{venueLine}</p>
        <p className="wcp-holder">{holder} - {tierName}</p>
      </div>
      <div className="wcp-tear" aria-hidden="true" />
      {children}
    </div>
  )
}

function PreviewTicket({ id }: { id: string }) {
  const [loaded, setLoaded] = useState(false)
  const [pass, setPass] = useState<PreviewPass | null>(null)
  const [booking, setBooking] = useState<PreviewBooking | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    function refresh() {
      try {
        const bookings = getPreviewBookings()
        const found = bookings.flatMap((item) => item.passes).find((item) => item.id === id) || findPreviewPass(id)
        setPass(found || null)
        setBooking(found ? bookings.find((item) => item.id === found.bookingId) || null : null)
        setError('')
      } catch {
        setError('The local booking could not be read. Browser storage may be blocked.')
      }
      setLoaded(true)
    }
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener(PREVIEW_UPDATED, refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener(PREVIEW_UPDATED, refresh)
    }
  }, [id])
  if (!loaded) return <DeskState title="opening ticket…" />
  if (error) return <DeskState title="ticket unavailable">{error}</DeskState>
  if (!pass) return <DeskState title="ticket not found">This ticket may belong to another browser, or its booking has been removed.</DeskState>
  const admitted = pass.status === 'admitted'
  const event = getDemoEventBySlug(pass.eventSlug)
  const dateLine = `${formatEventDate(pass.startsAt, event?.timezone)} at ${formatEventTime(pass.startsAt, event?.timezone)}`
  return (
    <section className="wc-wrap wc-page">
      <BackLink />
      <PassCard
        art={<Poster event={{ title: pass.eventTitle, posterUrl: pass.posterUrl }} className="wcp-art" />}
        title={pass.eventTitle}
        dateLine={dateLine}
        venueLine={`${pass.venueName}, ${pass.city}`}
        holder={pass.holderName}
        tierName={pass.tierName}
      >
        <QrZone state={admitted ? 'Admitted' : 'Valid'} code={pass.id} hint="show this code at the door.">
          <QRCodeSVG value={pass.code} size={200} level="M" bgColor="#ffffff" fgColor="#151515" marginSize={2} title={`Pass for ${pass.holderName}`} />
        </QrZone>
      </PassCard>
      <div className="wcp-actions">
        <ButtonLink href={`/events/${pass.eventSlug}`} variant="ghost">event details</ButtonLink>
        <button className="sf-button sf-button--ghost" onClick={() => window.print()}>print</button>
      </div>
      {booking && booking.passes.length > 1 && (
        <p className="wcp-detail">
          This booking has {booking.passes.length} tickets:{' '}
          {booking.passes.map((item, index) => (
            <span key={item.id}>
              {index > 0 && ' '}
              <Link href={`/tickets/${encodeURIComponent(item.id)}`}>Ticket {index + 1}</Link>
            </span>
          ))}
        </p>
      )}
    </section>
  )
}

function LiveTicket({ id, accessToken }: { id: string; accessToken: string | null }) {
  const { status } = useSession()
  const router = useRouter()
  const authTicket = trpc.wallet.getTicket.useQuery({ id }, { enabled: !accessToken && status === 'authenticated' })
  const guestTicket = trpc.wallet.getTicketGuest.useQuery({ id, accessToken: accessToken || '' }, { enabled: !!accessToken })
  const ticketQuery = accessToken ? guestTicket : authTicket
  const ticket = ticketQuery.data
  const valid = ticket?.status === 'VALID'
  const authQr = trpc.wallet.getRotatingQR.useQuery({ ticketId: id }, { enabled: !accessToken && status === 'authenticated' && valid, refetchInterval: 25_000 })
  const guestQr = trpc.wallet.getRotatingQRGuest.useQuery({ ticketId: id, accessToken: accessToken || '' }, { enabled: !!accessToken && valid, refetchInterval: 25_000 })
  const qrQuery = accessToken ? guestQr : authQr
  const [showTransfer, setShowTransfer] = useState(false)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [transferError, setTransferError] = useState('')
  const transfer = trpc.wallet.initiateTransfer.useMutation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!accessToken && status === 'unauthenticated') router.replace('/auth')
  }, [accessToken, status, router])
  if (ticketQuery.isLoading || (!accessToken && status !== 'authenticated')) {
    return <DeskState title="opening ticket…">{status === 'unauthenticated' && !accessToken ? 'Sign in to view your ticket.' : undefined}</DeskState>
  }
  if (ticketQuery.error) return <DeskState title="ticket unavailable">{ticketQuery.error.message}</DeskState>
  if (!ticket) return <DeskState title="ticket not found" />
  const labels: Record<string, string> = { VALID: 'valid', CHECKED_IN: 'checked in', TRANSFERRED: 'transferred', REFUNDED: 'refunded', VOIDED: 'voided' }
  const legacyPreview = id.startsWith('demo_ticket_') || !!accessToken?.startsWith('demo_wallet_')
  const canTransfer = valid && !accessToken && !legacyPreview
  const qrCurrent = qrQuery.data && qrQuery.data.expiresAt > now
  const dateLine = `${formatEventDate(ticket.event.startsAt, ticket.event.timezone)} at ${formatEventTime(ticket.event.startsAt, ticket.event.timezone)}`
  return (
    <section className="wc-wrap wc-page">
      <BackLink accessToken={accessToken} />
      <PassCard
        art={<Poster event={ticket.event} className="wcp-art" />}
        title={ticket.event.title}
        dateLine={dateLine}
        venueLine={ticket.event.venueName}
        holder={ticket.attendeeName || ticket.attendeeEmail || ticket.order.buyerEmail}
        tierName={ticket.ticketTier.name}
      >
        {valid ? (
          qrCurrent ? (
            <QrZone state={labels[ticket.status] || ticket.status} code={ticket.id} hint="show this code at the door. It refreshes every 25 seconds.">
              <QRCodeSVG value={qrQuery.data!.token} size={200} bgColor="#ffffff" fgColor="#151515" level="M" marginSize={2} title="Ticket admission QR code" />
            </QrZone>
          ) : (
            <div className="wcp-qr">
              <div className="wcp-unavail">
                <p>{qrQuery.error ? 'QR unavailable. Keep this page open and retry.' : 'Refreshing admission code…'}</p>
                <button className="sf-button sf-button--secondary" onClick={() => qrQuery.refetch()} disabled={qrQuery.isFetching}>Refresh</button>
              </div>
            </div>
          )
        ) : (
          <div className="wcp-qr">
            <p className="wcp-qr-state">{labels[ticket.status] || ticket.status}</p>
            <div className="wcp-unavail">{ticket.status === 'CHECKED_IN' ? 'Already checked in.' : 'This ticket is no longer active.'}</div>
            <p className="wcp-code">{ticket.id}</p>
          </div>
        )}
      </PassCard>
      <div className="wcp-actions">
        <Link className="sf-button sf-button--ghost" href={`/events/${ticket.event.slug}`}>Event details</Link>
      </div>
      {canTransfer && (
        <div className="wcp-transfer">
          <button className="sf-button sf-button--ghost" aria-expanded={showTransfer} onClick={() => setShowTransfer(!showTransfer)}>
            Transfer ticket
          </button>
          {showTransfer && (
            <form
              className="sf-form"
              onSubmit={async (e) => {
                e.preventDefault()
                setTransferError('')
                setMessage('')
                try {
                  await transfer.mutateAsync({ ticketId: id, recipientEmail: email.trim() })
                  const result = await authTicket.refetch()
                  if (result.data?.status !== 'TRANSFERRED') throw new Error('Transfer was submitted, but the updated ticket could not be confirmed. Refresh before retrying.')
                  setMessage('Ticket transferred. This QR is no longer valid.')
                  setShowTransfer(false)
                } catch (cause) {
                  setTransferError(cause instanceof Error ? cause.message : 'Transfer failed.')
                }
              }}
            >
              <label className="sf-field">
                <span className="sf-field__label">Recipient email</span>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <p className="sf-field__help">Transferring invalidates your ticket and assigns it to this recipient.</p>
              <button className="sf-button sf-button--primary" disabled={transfer.isPending}>
                {transfer.isPending ? 'Transferring…' : 'Send transfer'}
              </button>
            </form>
          )}
          {transferError && <p className="wco2-error" role="alert">{transferError}</p>}
          <p role="status">{message}</p>
        </div>
      )}
    </section>
  )
}

function TicketContent() {
  const { id } = useParams<{ id: string }>()
  const params = useSearchParams()
  const isDemo = usePortfolioMode()
  return isDemo ? <PreviewTicket id={id} /> : <LiveTicket id={id} accessToken={params.get('access')} />
}

export default function TicketDetailPage() {
  return (
    <AppShell footer={false}>
      <Suspense fallback={<DeskState title="Opening ticket…" />}>
        <TicketContent />
      </Suspense>
    </AppShell>
  )
}
