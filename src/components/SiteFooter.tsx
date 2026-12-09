'use client'

import Link from 'next/link'
import { usePortfolioMode } from '@/components/PortfolioMode'

const columns = [
  {
    title: 'attend',
    links: [
      { href: '/events', label: 'events' },
      { href: '/wallet', label: 'my tickets' },
    ],
  },
  {
    title: 'organize',
    links: [
      { href: '/organizers', label: 'overview' },
      { href: '/dashboard', label: 'dashboard' },
      { href: '/scan', label: 'check-in' },
    ],
  },
]

export function SiteFooter() {
  const preview = usePortfolioMode()
  return (
    <footer className="wc-footer wc-tear-top">
      <span className="wc-notch wc-notch--l" aria-hidden="true" />
      <span className="wc-notch wc-notch--r" aria-hidden="true" />
      <div className="wc-wrap wc-footer-inner">
        <div className="wc-footer-brand">
          <Link href="/" aria-label="WillCall home" className="wc-footer-lockup">
            <img src="/brand/willcall-logo-lockup-paper.svg" alt="WillCall" width="1471" height="232" />
          </Link>
          <p className="wc-footer-tagline">Event tickets and organizer tools</p>
          {preview ? (
            <p className="wc-footer-demo">
              Demo site. Events are fictional and no payments are taken.
            </p>
          ) : null}
        </div>
        <div className="wc-footer-cols">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="wc-footer-col">
              <h2>{column.title}</h2>
              {column.links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="wc-wrap wc-footer-base">
        <p>&copy; 2026 WillCall</p>
      </div>
    </footer>
  )
}
