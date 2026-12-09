'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '@/components/sifui/Icon'
import styles from './NotOnTheList.module.css'

function TicketPrint() {
  return (
    <div className={styles.ticketPrint}>
      <div className={styles.printHeader}><span>WillCall</span><span>Admit no one</span></div>
      <div className={styles.digits}><span>4</span><span className={styles.zero}>0</span><span>4</span></div>
      <div className={styles.printFooter}><span>One very wrong entrance</span><div className={styles.barcode} /><span>Page not found</span></div>
    </div>
  )
}

export function NotOnTheList() {
  const [torn, setTorn] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const upper = useRef<HTMLDivElement>(null)
  const lower = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const footerButton = useRef<HTMLButtonElement>(null)
  const paperButton = useRef<HTMLButtonElement>(null)
  const gesture = useRef<{ id: number; y: number; distance: number } | null>(null)
  const suppressClick = useRef(false)
  const reduced = useRef(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      reduced.current = preference.matches
      if (stage.current) stage.current.dataset.instant = preference.matches ? 'true' : 'false'
    }
    update()
    preference.addEventListener('change', update)
    return () => { preference.removeEventListener('change', update); cancelAnimationFrame(frame.current) }
  }, [])

  function cleanGesture() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    if (stage.current) delete stage.current.dataset.dragging
    if (upper.current) upper.current.style.transform = ''
    if (lower.current) lower.current.style.transform = ''
    gesture.current = null
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    suppressClick.current = false
    if (torn || gesture.current || !event.isPrimary || event.button !== 0) return
    gesture.current = { id: event.pointerId, y: event.clientY, distance: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    if (stage.current) {
      stage.current.dataset.dragging = 'true'
      stage.current.dataset.instant = reduced.current ? 'true' : 'false'
    }
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = gesture.current
    if (!active || active.id !== event.pointerId) return
    const distance = Math.max(0, event.clientY - active.y)
    active.distance = distance
    if (frame.current || reduced.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const pull = Math.min(active.distance, 150) + Math.max(0, active.distance - 150) * .16
      if (upper.current) upper.current.style.transform = `translate3d(0, ${-pull * .16}px, 0)`
      if (lower.current) lower.current.style.transform = `translate3d(0, ${pull * .65}px, 0)`
    })
  }

  function end(event: PointerEvent<HTMLButtonElement>, canceled = false) {
    const active = gesture.current
    if (!active || active.id !== event.pointerId) return
    const distance = active.distance
    cleanGesture()
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (distance > 8) suppressClick.current = true
    if (!canceled && distance > 64) tear()
  }

  function tear() {
    if (document.activeElement === paperButton.current) footerButton.current?.focus({ preventScroll: true })
    setTorn(true)
  }

  function toggle(instant: boolean) {
    if (suppressClick.current && !instant) { suppressClick.current = false; return }
    suppressClick.current = false
    if (stage.current) stage.current.dataset.instant = instant || reduced.current ? 'true' : 'false'
    if (torn) setTorn(false)
    else tear()
  }

  return (
    <section className={styles.page} aria-labelledby="lost-title">
      <header className={styles.intro}>
        <div><h1 id="lost-title">Not on the list</h1></div>
        <p className={styles.explanation}>This page doesn’t exist.<br />Your next night out still does.</p>
      </header>

      <div className={styles.stage} ref={stage} data-torn={torn ? 'true' : 'false'}>
        <Link href="/events" className={styles.exitArt} aria-label="Find an event" aria-hidden={!torn} tabIndex={torn ? 0 : -1}>
          <div className={styles.exitWords} aria-hidden="true"><span>THE WAY</span><span>OUT</span></div>
          <svg className={styles.exitArrow} aria-hidden="true" viewBox="0 0 200 200" fill="none"><path d="M30 170 164 36M32 30h138v138" stroke="currentColor" strokeWidth="23" strokeLinejoin="miter" /></svg>
          <span className={styles.exitCaption}>Find an event</span>
        </Link>
        <div ref={upper} className={`${styles.piece} ${styles.upper}`} aria-hidden="true"><TicketPrint /></div>
        <div ref={lower} className={`${styles.piece} ${styles.lower}`} aria-hidden="true"><TicketPrint /></div>
        <div className={styles.tearLine} aria-hidden="true"><span /><span>Tear here</span><span /></div>
        <button ref={paperButton} type="button" className={styles.paperGrab} aria-label="Tear the invalid ticket" tabIndex={torn ? -1 : 0} disabled={torn}
          onPointerDown={begin} onPointerMove={move} onPointerUp={event => end(event)} onPointerCancel={event => end(event, true)}
          onLostPointerCapture={() => { if (gesture.current) cleanGesture() }} onClick={event => toggle(event.detail === 0)} />
      </div>

      <div className={styles.interactionRow}>
        <p className={styles.status} aria-live="polite">{torn ? 'That felt good. Now, an actual event.' : 'Bad link. Perfectly good ticket to tear up.'}</p>
        <button ref={footerButton} type="button" className={styles.tearButton}
          onPointerDown={begin} onPointerMove={move} onPointerUp={event => end(event)}
          onPointerCancel={event => end(event, true)} onLostPointerCapture={() => { if (gesture.current) cleanGesture() }}
          onClick={event => toggle(event.detail === 0)}>
          <Icon name={torn ? 'refresh-ccw-01' : 'arrow-down'} />
          <span>{torn ? 'put it back' : 'pull to tear. or just click.'}</span>
        </button>
      </div>

      <footer className={styles.recovery}>
        <p>The front door is always open.</p>
        <div className={styles.actions}>
          <Link href="/events" className={styles.homeLink}>Find an event</Link>
          <Link href="/" className={`sf-button sf-button--primary ${styles.eventLink}`}><span>back to WillCall</span><span className="sf-button__cap" aria-hidden="true"><Icon name="arrow-right" /></span></Link>
        </div>
      </footer>
    </section>
  )
}
