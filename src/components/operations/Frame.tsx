'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/AppShell'

export function OperationsFrame({ title, lead, actions, links, children }: {
  title: string
  lead?: string
  actions?: ReactNode
  links?: { href: string; label: string }[]
  children: ReactNode
}) {
  return (
    <AppShell>
      <div className="wc-wrap wc-page">
        <header className="wco-head">
          <div className="wco-head-main">
            <h1 className="ww-title">{title}</h1>
            {lead && <p className="wco-lead">{lead}</p>}
            {links && links.length > 0 && (
              <nav className="wco-quiet-links" aria-label="Workspace">
                {links.map((link) => (
                  <Link key={link.href} href={link.href}>{link.label}</Link>
                ))}
              </nav>
            )}
          </div>
          {actions && <div className="wco-head-actions">{actions}</div>}
        </header>
        {children}
      </div>
    </AppShell>
  )
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`sf-field ${className}`}>
      <span className="sf-field__label">{label}</span>
      {children}
      {hint && <span className="sf-field__help">{hint}</span>}
    </label>
  )
}

export function MissingEvent() {
  return (
    <OperationsFrame title="Event not found">
      <div className="ww-empty">
        <p>This event is not available in this workspace.</p>
        <Link className="sf-button sf-button--primary" href="/dashboard">Back to dashboard</Link>
      </div>
    </OperationsFrame>
  )
}
