'use client'

import { useParams } from 'next/navigation'

import { PreviewAttendees } from '@/components/operations/Attendees'

export default function Page() {

  const { id } = useParams<{ id: string }>()
  return <PreviewAttendees id={id} />
}
