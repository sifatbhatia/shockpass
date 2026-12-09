'use client'

import { useParams } from 'next/navigation'

import { PreviewScanner } from '@/components/operations/Scanner'

export default function Page() {

  const { id } = useParams<{ id: string }>()
  return <PreviewScanner eventId={id} />
}
