'use client'

import { useParams } from 'next/navigation'

import { PreviewEventWorkspace } from '@/components/operations/EventEditor'

export default function Page() {

  const { id } = useParams<{ id: string }>()
  return <PreviewEventWorkspace id={id} />
}
