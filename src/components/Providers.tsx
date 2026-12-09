'use client'

import { SessionProvider } from 'next-auth/react'
import { ToastProvider } from '@/components/sifui/ToastProvider'

export function Providers({ children, preview = false }: { children: React.ReactNode; preview?: boolean }) {
  return (
    <SessionProvider session={preview ? null : undefined} refetchOnWindowFocus={!preview}>
      <ToastProvider>{children}</ToastProvider>
    </SessionProvider>
  )
}
