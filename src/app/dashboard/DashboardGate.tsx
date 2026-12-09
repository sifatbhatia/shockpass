"use client"

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { useOperationsPreview } from '@/components/operations/local-store'

export function useIsOrganizer() {
  const { data: session } = useSession()
  return session?.user?.role === 'ORGANIZER' || session?.user?.role === 'ADMIN'
}

function LiveDashboardGate({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const hasOrganizerRole = session?.user?.role === 'ORGANIZER' || session?.user?.role === 'ADMIN'
  useEffect(() => {
    if (status === 'unauthenticated') router.replace(`/auth?tab=signup&callbackUrl=${encodeURIComponent(pathname)}`)
  }, [pathname, status, router])
  if (status === 'loading') return <AppShell><div className="wc-wrap wc-page wco-shell"><p role="status">Checking organizer access…</p></div></AppShell>
  if (status === 'unauthenticated') return <AppShell><div className="wc-wrap wc-page wco-shell"><p role="status">Sign in to use live organizer tools.</p><Link className="sf-button sf-button--primary" href={`/auth?callbackUrl=${encodeURIComponent(pathname)}`}>Sign in</Link></div></AppShell>
  if (!hasOrganizerRole) return <AppShell><div className="wc-wrap wc-page wco-shell"><div className="wc-empty"><h1>Organizer access required</h1><p>Live organizer tools are approval-based. Your current account does not have an organizer role.</p><div className="sf-controls"><Link className="sf-button sf-button--primary" href="/organizers">Organizer information</Link><Link className="sf-button sf-button--ghost" href="/">Back home</Link></div></div></div></AppShell>
  return <>{children}</>
}

export function DashboardGate({ children }: { children: React.ReactNode }) {
  const preview = useOperationsPreview()
  return preview ? <>{children}</> : <LiveDashboardGate>{children}</LiveDashboardGate>
}
