import { AppShell } from '@/components/AppShell'
import { WaveLoader } from '@/components/ui/WaveLoader'

export default function Loading() {
  return (
    <AppShell>
      <div className="wc-wrap wc-page">
        <WaveLoader />
      </div>
    </AppShell>
  )
}
