"use client"

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

import { PreviewScanner } from '@/components/operations/Scanner'

function ScanRoute() {

  const params = useSearchParams()
  return <PreviewScanner key={params.get('event') ?? 'select'} eventId={params.get('event') ?? ''} />
}

export default function ScanPage() {
  return <Suspense fallback={<p role="status">Loading check-in…</p>}><ScanRoute /></Suspense>
}
