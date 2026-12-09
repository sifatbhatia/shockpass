'use client'

import { AppShell } from '@/components/AppShell'
import { Button } from '@/components/ui/Button'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <AppShell>
      <section className="wc-wrap wc-page">
        <div className="wc-empty">
          <h1 className="wc-title">Something went wrong</h1>
          <p>Try again, or head back to the events.</p>
          <div className="wc-actions">
            <Button onClick={reset}>Try again</Button>
          </div>
        </div>
      </section>
    </AppShell>
  )
}
