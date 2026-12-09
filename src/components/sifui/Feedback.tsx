'use client'

import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'

type StatusProps = {
  state: 'saved' | 'attention' | 'waiting'
  children: ReactNode
  className?: string
}

export function Status({ state, children, className }: StatusProps) {
  return (
    <span className={`sf-status${className ? ' ' + className : ''}`} data-state={state} role="status">
      {children}
    </span>
  )
}

type BadgeProps = {
  tone?: 'signal' | 'hot' | 'outline'
  children: ReactNode
  className?: string
}

export function Badge({ tone, children, className }: BadgeProps) {
  return (
    <span className={`sf-badge${tone ? ` sf-badge--${tone}` : ''}${className ? ' ' + className : ''}`}>{children}</span>
  )
}

export function Progress(props: ComponentProps<'progress'>) {
  return <progress className="sf-progress" {...props} />
}

export function Meter(props: ComponentProps<'meter'>) {
  return <meter className="sf-meter" {...props} />
}

/* The toast is a styled block, not a behavior: we own hidden. */
type ToastProps = {
  message: string | null
  ms?: number
}

export function Toast({ message, ms = 2600 }: ToastProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (message) {
      node.textContent = message
      node.hidden = false
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        node.hidden = true
      }, ms)
    } else {
      node.hidden = true
    }
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [message, ms])
  return <span ref={ref} className="sf-toast" role="status" aria-live="polite" hidden />
}
