'use client'

import { AppShell } from '@/components/AppShell'
import { DatabaseWallet } from '@/components/operations/DatabaseWallet'
import { PreviewWallet } from '@/components/operations/Wallet'
import { useOperationsPreview } from '@/components/operations/local-store'

export default function Page() {
  const preview = useOperationsPreview()
  return (
    <AppShell>
      <div className="wc-wrap wc-page">
        <h1 className="wc-h1">My tickets</h1>
        {preview ? <PreviewWallet /> : <DatabaseWallet />}
      </div>
    </AppShell>
  )
}
