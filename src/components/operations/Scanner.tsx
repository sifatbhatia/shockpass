'use client'

import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/sifui/Icon'
import type { SifUIIconName } from '@/components/sifui/icons.generated'
import { trpc } from '@/trpc/client'
import { ScanCamera } from '@/components/ScanCamera'
import { findPreviewPass, markPreviewPassAdmitted } from '@/lib/preview-store'
import { Field, MissingEvent, OperationsFrame } from './Frame'
import { displayDate, useOperationsData, type OperationsPass } from './local-store'

type AdmissionResult = { kind: 'admitted' | 'already' | 'invalid' | 'wrong' | 'error'; title: string; detail: string; pass?: OperationsPass }

function ResultPanel({ result, onNext }: { result: AdmissionResult; onNext: () => void }) {
  const valid = result.kind === 'admitted'
  const invalid = result.kind === 'invalid' || result.kind === 'wrong' || result.kind === 'error'
  const iconName: SifUIIconName = valid ? 'check' : result.kind === 'already' ? 'clock' : 'x-close'
  return (
    <div className={`wco-result${valid ? '' : invalid ? ' wco-result--hot' : ''}`} role={valid ? 'status' : 'alert'} aria-live="polite">
      <div className="wco-result-icon">
        <Icon name={iconName} />
      </div>
      <h3>{valid ? 'Admit' : result.title}</h3>
      {valid && result.pass && <p>{result.pass.holderName} - {result.pass.tierName}</p>}
      {!valid && <p>{result.detail}</p>}
      {result.kind === 'already' && result.pass?.admittedAt && <p>First admitted {displayDate(result.pass.admittedAt)}.</p>}
      <button className="sf-button sf-button--secondary" type="button" onClick={onNext}>Next guest</button>
    </div>
  )
}

export function PreviewScanner({ eventId = '' }: { eventId?: string }) {
  const [selected, setSelected] = useState(eventId)
  const { events, bookings, loaded, refresh, preview, error } = useOperationsData(selected)
  const validate = trpc.scan.validate.useMutation()
  const utils = trpc.useUtils()
  const scanning = useRef(false)
  const [camera, setCamera] = useState(false)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<AdmissionResult | null>(null)
  const event = events.find((e) => e.id === selected)
  const passes = bookings.filter((b) => b.eventId === selected).flatMap((b) => b.passes)
  const admitted = passes.filter((p) => p.status === 'admitted').sort((a, b) => (b.admittedAt ?? '').localeCompare(a.admittedAt ?? ''))

  if (error) {
    return (
      <OperationsFrame title="Check-in">
        <p role="alert">{error.message}</p>
        <button className="sf-button sf-button--secondary" onClick={refresh}>Try again</button>
      </OperationsFrame>
    )
  }
  if (loaded && eventId && !events.some((e) => e.id === eventId)) return <MissingEvent />

  async function submitToken(token: string) {
    if (!event || scanning.current || !token.trim()) return
    scanning.current = true
    setResult(null)
    try {
      const response = await validate.mutateAsync({ eventId: event.id, qrToken: token.trim() })
      const success = ['VALID', 'VIP', 'GUESTLIST'].includes(response.result)
      const duplicate = response.result === 'ALREADY_SCANNED'
      const pass = passes.find((p) => p.id === response.ticket?.id)
      setResult({
        kind: success ? 'admitted' : duplicate ? 'already' : 'invalid',
        title: success ? 'Admit' : duplicate ? 'Already checked in' : 'Not valid',
        detail: success
          ? `${response.ticket?.attendeeName || 'Guest'} - ${response.ticket?.tierName || 'Ticket'}`
          : duplicate
            ? 'This ticket was already scanned. No second entry was recorded.'
            : 'This code is invalid, expired, or for another event.',
        pass: pass ? { ...pass, admittedAt: response.ticket?.checkedInAt?.toISOString() ?? pass.admittedAt } : undefined,
      })
      await utils.organizer.workspace.invalidate()
      await utils.scan.invalidate()
      refresh()
    } catch (cause) {
      setResult({ kind: 'error', title: 'Not valid', detail: cause instanceof Error ? cause.message : 'The server could not confirm admission. Try again with the same code.' })
    } finally {
      scanning.current = false
    }
  }

  function admit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!event) return
    if (!preview) {
      void submitToken(code)
      return
    }
    try {
      const token = code.trim()
      const pass = findPreviewPass(token)
      if (!pass || pass.code !== token) {
        setResult({ kind: 'invalid', title: 'Not valid', detail: 'This code does not match a ticket saved in this browser.' })
        return
      }
      if (pass.eventId !== event.id) {
        setResult({ kind: 'wrong', title: 'Not valid', detail: `This ticket is for ${pass.eventTitle}.`, pass })
        return
      }
      if (pass.status === 'admitted') {
        setResult({ kind: 'already', title: 'Already checked in', detail: 'No second entry was recorded.', pass })
        refresh()
        return
      }
      const updated = markPreviewPassAdmitted(pass.id)
      const saved = findPreviewPass(pass.code)
      if (!updated || !saved || saved.status !== 'admitted') {
        setResult({ kind: 'error', title: 'Not valid', detail: 'The local record could not be updated. Check browser storage and try again.' })
        return
      }
      setResult({ kind: 'admitted', title: 'Admit', detail: `${saved.holderName} - ${saved.tierName}`, pass: saved })
      refresh()
    } catch {
      setResult({ kind: 'error', title: 'Not valid', detail: 'No admission was confirmed. Browser storage may be blocked or full.' })
    }
  }

  return (
    <OperationsFrame
      title="Check-in"
      lead={event ? `${event.title} - ${event.venueName}` : 'Choose an event first.'}
      links={event ? [
        { href: '/dashboard', label: 'Dashboard' },
        { href: `/dashboard/events/${event.id}`, label: 'Manage' },
        { href: `/dashboard/events/${event.id}/attendees`, label: 'Guests' },
      ] : undefined}
    >
      {!loaded ? (
        <p role="status">Loading…</p>
      ) : (
        <>
          {!eventId && (
            <div className="sf-form wco-room-select">
              <Field label="Event">
                <select value={selected} disabled={validate.isPending} onChange={(e) => { setSelected(e.target.value); setResult(null); setCode('') }}>
                  <option value="">Select an event</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}{e.source === 'draft' ? ' (draft)' : ''}</option>
                  ))}
                </select>
              </Field>
            </div>
          )}
          <div className="wco-scan-layout">
            <section>
              <form className="sf-form" onSubmit={admit}>
                <Field label="Ticket code" hint="Copy the full code from the ticket in the wallet.">
                  <textarea required rows={3} value={code} disabled={!event} onChange={(e) => { setCode(e.target.value); setResult(null) }} placeholder={event ? 'Paste the ticket code' : 'Select an event first'} autoComplete="off" spellCheck={false} />
                </Field>
                <button type="submit" className="sf-button sf-button--primary" disabled={!event || !code.trim() || validate.isPending}>
                  {validate.isPending ? 'Checking…' : 'Check in'}
                </button>
              </form>
              {!preview && event && (
                <div className="sf-controls">
                  <button type="button" className="sf-button sf-button--secondary" onClick={() => setCamera((value) => !value)}>
                    {camera ? 'Stop camera' : 'Use camera'}
                  </button>
                </div>
              )}
              {!preview && camera && event && (
                <ScanCamera key={event.id} active paused={validate.isPending || !!result} onScan={(value) => { void submitToken(value) }} />
              )}
              {result && (
                <ResultPanel
                  result={result}
                  onNext={() => {
                    setResult(null)
                    setCode('')
                  }}
                />
              )}
            </section>
            <aside className="wco-ledger">
              <h2>Door</h2>
              <p className="wco-door-count">{event ? `${admitted.length} in of ${passes.length}` : 'No event selected'}</p>
              <h3>Recent</h3>
              {admitted.length === 0 ? (
                <p className="wc-muted">The door list is empty so far.</p>
              ) : (
                <ol className="wco-admission-list">
                  {admitted.slice(0, 10).map((p) => (
                    <li key={p.id}>
                      <strong>{p.holderName}</strong>
                      <span>{p.tierName}</span>
                      <small>{p.admittedAt ? displayDate(p.admittedAt) : ''}</small>
                    </li>
                  ))}
                </ol>
              )}
            </aside>
          </div>
          {!passes.length && event && (
            <p className="wc-muted">
              No tickets for this event yet.{' '}
              <Link href={event.source === 'sample' || !preview ? `/events/${event.slug}` : '/events'}>View event</Link>
            </p>
          )}
        </>
      )}
    </OperationsFrame>
  )
}
