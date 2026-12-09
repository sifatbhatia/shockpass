'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { Field, OperationsFrame } from './Frame'
import { trpc } from '@/trpc/client'
import { getOrganizerProfile, saveOrganizerProfile, useOperationsData, type OrganizerProfile } from './local-store'

export function PreviewOnboarding() {
  const data = useOperationsData()
  const { preview } = data
  const update = trpc.organizer.updateProfile.useMutation()
  const utils = trpc.useUtils()
  const [profile, setProfile] = useState<OrganizerProfile>({ name: '', slug: '', city: '', email: '' })
  const [ready, setReady] = useState(false)
  const [receipt, setReceipt] = useState('')
  const [error, setError] = useState('')

  if (!ready) {
    if (preview) {
      setProfile(getOrganizerProfile())
      setReady(true)
    } else if (data.loaded && !data.error) {
      setProfile(data.profile)
      setReady(true)
    }
  }

  const change = (key: keyof OrganizerProfile, value: string) => {
    setProfile((p) => ({ ...p, [key]: value }))
    setReceipt('')
    setError('')
  }

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setReceipt('')
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(profile.slug)) {
      setError('Use lowercase letters, numbers and single hyphens for the public slug.')
      return
    }
    try {
      if (preview) {
        saveOrganizerProfile(profile)
        setReceipt('Profile saved.')
      } else {
        await update.mutateAsync({ name: profile.name, organizerSlug: profile.slug, organizerCity: profile.city })
        await utils.organizer.invalidate()
        setReceipt('Profile saved.')
      }
    } catch (cause) {
      setError(preview ? 'Could not save the profile. Browser storage may be blocked or full.' : cause instanceof Error ? cause.message : 'Could not save your profile.')
    }
  }

  return (
    <OperationsFrame title="Profile" links={[{ href: '/dashboard', label: 'Dashboard' }]}>
      {data.error && (
        <p role="alert">
          {data.error.message}{' '}
          <button className="sf-button sf-button--secondary" onClick={data.refresh}>Try again</button>
        </p>
      )}
      <form className="sf-form wco-profile-form" onSubmit={save}>
        <Field label="Organizer name">
          <input required minLength={2} maxLength={100} value={profile.name} disabled={!ready} onChange={(e) => change('name', e.target.value)} autoComplete="organization" placeholder="Your organizer or collective name" />
        </Field>
        <Field label="Public slug" hint="Use lowercase letters and numbers, joined by hyphens.">
          <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={profile.slug} disabled={!ready} onChange={(e) => change('slug', e.target.value)} placeholder="your-organizer" autoComplete="off" />
        </Field>
        <Field label="Home city">
          <input required minLength={2} value={profile.city} disabled={!ready} onChange={(e) => change('city', e.target.value)} autoComplete="address-level2" placeholder="City, state or country" />
        </Field>
        <Field label="Contact email" hint={preview ? undefined : 'Account email, read-only here.'}>
          <input required type="email" value={profile.email} readOnly={!preview} disabled={!ready} onChange={(e) => change('email', e.target.value)} autoComplete="email" />
        </Field>
        <div className="sf-controls">
          <button className="sf-button sf-button--primary" type="submit" disabled={!ready || update.isPending}>
            {update.isPending ? 'Saving…' : 'Save profile'}
          </button>
          <Link className="wco-text-btn" href="/dashboard">Back to dashboard</Link>
        </div>
        <p role="status">{receipt}</p>
        {error && <p className="wco-hot" role="alert">{error}</p>}
      </form>
    </OperationsFrame>
  )
}
