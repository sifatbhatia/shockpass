'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { getProviders, signIn, useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Icon } from '@/components/sifui/Icon'
import { AppShell } from '@/components/AppShell'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { walletConnectProjectId } from '@/lib/wallet-env'

type AccountProviderMap = NonNullable<Awaited<ReturnType<typeof getProviders>>>
type AccountProvider = AccountProviderMap[keyof AccountProviderMap]

const WalletAuthOption = dynamic(
  () => import('@/components/WalletAuthOption').then((mod) => mod.WalletAuthOption),
  { ssr: false, loading: () => <p className="wau-note" role="status">Loading wallet connection…</p> },
)

function safeCallbackUrl(value: string | null, fallback = '/wallet') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback
  return value
}

function OptionCard({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link href={href} className="wau-card">
      <span>
        <strong>{title}</strong>
        <span>{sub}</span>
      </span>
      <Icon name="arrow-right" />
    </Link>
  )
}

function PreviewEntry() {
  return (
    <>
      <OptionCard href="/dashboard" title="Organizer" sub="Manage events and check people in" />
      <OptionCard href="/wallet" title="Guest" sub="See your tickets" />
      <p className="wau-note">Demo accounts. Nothing here is real.</p>
    </>
  )
}

function ConnectedEntry() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, update, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [providerLoading, setProviderLoading] = useState(true)
  const [providers, setProviders] = useState<AccountProvider[]>([])
  const [error, setError] = useState(searchParams.has('error') ? 'Sign-in could not be completed. Try again with a configured provider.' : '')
  const prototypeEnabled = providers.some((provider) => provider.id === 'prototype')
  const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'), prototypeEnabled ? '/dashboard' : '/wallet')

  useEffect(() => {
    if (session?.user && !providerLoading) router.replace(callbackUrl)
  }, [callbackUrl, providerLoading, session, router])

  useEffect(() => {
    let active = true
    getProviders()
      .then((result) => {
        if (!active) return
        if (!result) setError('Account services are unavailable. Check the database and authentication configuration.')
        setProviders(Object.values(result ?? {}))
      })
      .catch(() => {
        if (active) setError('Account services are unavailable. Check the database and authentication configuration.')
      })
      .finally(() => {
        if (active) setProviderLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handlePrototypeAuth = async () => {
    setError('')
    setLoading(true)
    try {
      const result = await signIn('prototype', { redirect: false, redirectTo: callbackUrl })
      if (!result?.ok || result.error) {
        setError('The demo workspace is unavailable. Its isolated showcase database and seeded organizer must be configured.')
        return
      }
      const refreshedSession = await update()
      if (refreshedSession?.user.id !== 'showcase_organizer' || refreshedSession.user.role !== 'ORGANIZER') {
        setError('The shared prototype session could not be confirmed. No demo access was confirmed.')
        return
      }
      router.refresh()
      router.replace(callbackUrl)
    } catch {
      setError('Account services could not be reached. Try again when the backend is available.')
    } finally {
      setLoading(false)
    }
  }

  const oauthProviders = providers.filter((provider) => provider.type === 'oauth' || provider.type === 'oidc')
  const walletEnabled = Boolean(walletConnectProjectId) && providers.some((provider) => provider.id === 'wallet')

  return (
    <>
      {providerLoading && <p className="wau-note" role="status">Checking sign-in methods…</p>}
      {status === 'authenticated' && <p className="wau-note" role="status">Opening your account…</p>}
      {error && <p className="wau-error" role="alert">{error}</p>}
      <div className="wau-actions">
        {prototypeEnabled && (
          <button
            type="button"
            className="sf-button sf-button--primary"
            disabled={loading || status === 'loading' || status === 'authenticated'}
            onClick={handlePrototypeAuth}
          >
            {loading ? 'Opening demo workspace…' : 'Open demo workspace'}
          </button>
        )}
        {oauthProviders.map((provider) => (
          <button
            key={provider.id}
            type="button"
            className="wau-card"
            disabled={loading}
            onClick={async () => {
              setLoading(true)
              setError('')
              try {
                await signIn(provider.id, { redirectTo: callbackUrl })
              } catch {
                setError('The sign-in provider could not be reached.')
              } finally {
                setLoading(false)
              }
            }}
          >
            <span>
              <strong>Continue with {provider.name}</strong>
            </span>
            <Icon name="arrow-right" />
          </button>
        ))}
      </div>
      {walletEnabled && <WalletAuthOption callbackUrl={callbackUrl} />}
      {!providerLoading && !prototypeEnabled && oauthProviders.length === 0 && !walletEnabled && (
        <p className="wau-note">
          No sign-in methods are available. You can still <Link href="/events">browse events</Link>.
        </p>
      )}
      {prototypeEnabled && <p className="wau-note">Demo accounts. Nothing here is real.</p>}
    </>
  )
}

export function AuthWalletForm() {
  const portfolioMode = usePortfolioMode()
  return (
    <AppShell>
      <div className="wc-wrap wc-page">
        <div className="wau-wrap">
          <h1 className="wau-title">Sign in</h1>
          {portfolioMode ? <PreviewEntry /> : <ConnectedEntry />}
        </div>
      </div>
    </AppShell>
  )
}
