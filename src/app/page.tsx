import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@/trpc/routers/_app'
import { pageMetadata } from '@/lib/seo'
import { DEMO_EVENTS } from '@/lib/demo-events'
import { AppShell } from '@/components/AppShell'
import { Landing } from '@/components/site/Landing'

export const metadata = pageMetadata.home()
export const dynamic = 'force-dynamic'

type EventListOutput = inferRouterOutputs<AppRouter>['event']['list']
export type HomePageEventItem = EventListOutput['events'][number]

export default async function HomePage() {
  const preview = process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL
  let initialEvents: HomePageEventItem[] = preview
    ? (DEMO_EVENTS as unknown as HomePageEventItem[])
    : []
  let loadError = false

  if (!preview) {
    try {
      const { serverCaller } = await import('@/trpc/server')
      const caller = await serverCaller()
      const result = await caller.event.list({ limit: 12 })
      if (result.events.some((event) => event.id.startsWith('demo_event_'))) {
        throw new Error('Live listing returned sample inventory')
      }
      initialEvents = result.events
    } catch (error) {
      loadError = true
      console.error('[HomePage] Failed to fetch events:', error)
    }
  }

  return (
    <AppShell>
      <Landing events={initialEvents} loadError={loadError} />
    </AppShell>
  )
}
