'use client'

import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { ButtonLink } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'

const blocks = [
  { title: 'Publish', body: 'Set ticket types, prices and when sales open.' },
  { title: 'Sell', body: 'Guests check out in a few taps. No account needed.' },
  { title: 'Check in', body: 'Scan tickets at the door or find guests by name.' },
] as const

const stubs = [
  { name: 'Early Bird', price: '$35' },
  { name: 'General', price: '$45' },
  { name: 'VIP', price: '$85' },
] as const

export function OrganizersPageView() {
  return (
    <AppShell>
      <div className="wc-wrap wc-page">
        <h1 className="wc-h1">Run your events on WillCall</h1>
        <p className="wc-lead wc-org-lead">
          Publish an event and check people in at the door.
        </p>
        <div className="wc-actions">
          <ButtonLink href="/dashboard" variant="primary" cap="arrow-right">
            open dashboard
          </ButtonLink>
          <Link href="/events" className="wc-rail-more">
            see events <Icon name="arrow-right" />
          </Link>
        </div>
        <div className="wor-blocks">
          {blocks.map((block) => (
            <div key={block.title}>
              <h2>{block.title}</h2>
              <p>{block.body}</p>
            </div>
          ))}
        </div>
        <div className="wor-stubs" aria-hidden="true">
          {stubs.map((stub) => (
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
    </AppShell>
  )
}
