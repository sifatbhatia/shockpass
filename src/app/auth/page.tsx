import { Suspense } from 'react'
import { AuthWalletForm } from '@/components/AuthWalletForm'

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="wc-wrap wc-page"><p className="wc-muted" role="status">Loading account options…</p></div>}>
      <AuthWalletForm />
    </Suspense>
  )
}
