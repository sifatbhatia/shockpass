'use client'

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { usePathname } from 'next/navigation'

function reveal(element: HTMLElement, duration: number, offset = 0, entrance = false) {
  const input = document.documentElement.dataset.wcMotionInput
  if (input === 'keyboard' || (!entrance && input !== 'pointer')) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const easing = getComputedStyle(document.documentElement).getPropertyValue('--sf-ease').trim() || 'cubic-bezier(.2, .8, .2, 1)'
  const animation = element.animate([
    { opacity: entrance ? (reduced ? .85 : .6) : 0, transform: offset && !reduced ? `translateY(${offset}px)` : 'none' },
    { opacity: 1, transform: 'none' },
  ], { duration: reduced ? 100 : duration, easing })
  return () => animation.cancel()
}

function useReveal(ref: RefObject<HTMLElement | null>, trigger: unknown, duration: number, offset = 0) {
  useLayoutEffect(() => {
    if (trigger && ref.current) return reveal(ref.current, duration, offset)
  }, [ref, trigger, duration, offset])
}


export function MotionStatus({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useReveal(ref, children, 160)
  return <p ref={ref} className={`wc-motion-status ${className}`} role="status" aria-live="polite" data-wc-motion="feedback">{children}</p>
}

export function PageMotion() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    // Operational surfaces stay still so codes and door results remain readable.
    if (!pathname || /^\/(scan|wallet|tickets)(\/|$)/.test(pathname) || /\/check-in\/?$/.test(pathname)) return
    if (document.documentElement.dataset.wcMotionInput === 'keyboard') return
    const main = document.getElementById('main-content')
    if (!main) return
    const seen = new WeakSet<HTMLElement>()
    const cleanups: Array<() => void> = []
    const enter = () => {
      const targets = [main.querySelector<HTMLElement>('h1'), main.querySelector<HTMLElement>('.wc-featured-image picture, .wca-detail-art > .wca-poster')]
      for (const target of targets) {
        if (!target || seen.has(target) || /^Loading\b/i.test(target.textContent?.trim() || '')) continue
        seen.add(target)
        target.dataset.wcMotion = 'entry'
        const title = target.tagName === 'H1'
        const cleanup = reveal(target, title ? 220 : 260, title ? 6 : 8, true)
        if (cleanup) cleanups.push(cleanup)
      }
    }
    enter()
    // Data-backed pages can mount their real heading/artwork after the shell.
    const observer = new MutationObserver(enter)
    observer.observe(main, { childList: true, subtree: true })
    return () => { observer.disconnect(); cleanups.forEach(cleanup => cleanup()) }
  }, [pathname])
  return null
}

export function MotionController() {
  useEffect(() => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!root.dataset.wcMotionInput) root.dataset.wcMotionInput = 'idle'
    const settle = () => {
      document.querySelectorAll<HTMLElement>('[data-wc-motion]').forEach(element => {
        element.getAnimations().forEach(animation => animation.cancel())
      })
    }
    const pointer = () => { if (root.dataset.wcMotionInput !== 'pointer') root.dataset.wcMotionInput = 'pointer' }
    const keyboard = () => {
      if (root.dataset.wcMotionInput !== 'keyboard') { root.dataset.wcMotionInput = 'keyboard'; settle() }
    }
    const toggle = (event: Event) => {
      const details = event.target
      if (!(details instanceof HTMLDetailsElement) || !details.matches('.wcu-disclosure[open]')) return
      const body = details.querySelector<HTMLElement>(':scope > div')
      if (body) {
        body.dataset.wcMotion = 'disclosure'
        body.getAnimations().forEach(animation => animation.cancel())
        reveal(body, 160)
      }
    }
    const preferenceChanged = () => { settle() }
    document.addEventListener('pointerdown', pointer, true)
    document.addEventListener('pointermove', pointer, { capture: true, passive: true })
    document.addEventListener('keydown', keyboard, true)
    document.addEventListener('toggle', toggle, true)
    reduced.addEventListener('change', preferenceChanged)
    return () => {
      settle()
      document.removeEventListener('pointerdown', pointer, true)
      document.removeEventListener('pointermove', pointer, true)
      document.removeEventListener('keydown', keyboard, true)
      document.removeEventListener('toggle', toggle, true)
      reduced.removeEventListener('change', preferenceChanged)
      delete root.dataset.wcMotionInput
    }
  }, [])
  return null
}
