'use client'

import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { ButtonLink } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'
import { TicketStack } from '@/components/site/TicketStack'

const steps = [
  { title: 'Publish', body: 'Set ticket types, prices and when sales open.' },
  { title: 'Sell', body: 'Guests check out in a few taps. No account needed.' },
  { title: 'Check in', body: 'Scan tickets at the door or find guests by name.' },
] as const

export function OrganizersPageView() {
  return (
    <AppShell>
      <section className="wc-wrap wor-hero">
        <div className="wor-copy">
          <h1 className="wc-h1">Run your events on WillCall</h1>
          <p className="wc-lead">Publish an event and check people in at the door.</p>
          <div className="wc-actions wor-actions">
            <ButtonLink href="/dashboard" variant="primary" cap="arrow-right">
              open dashboard
            </ButtonLink>
            <Link href="/events" className="wc-rail-more">
              see events <Icon name="arrow-right" />
            </Link>
          </div>
        </div>
        <TicketStack className="wc-tks--light" />
      </section>

      <section className="wor-steps" aria-labelledby="wor-steps-title">
        <div className="wc-wrap">
          <h2 className="wc-h2" id="wor-steps-title">From draft to door</h2>
          <ol className="wc-how-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="wc-how-num" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </AppShell>
  )
}
