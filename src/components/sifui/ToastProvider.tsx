'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { Toast } from './Feedback'

type ToastApi = {
  success: (message: string) => void
  error: (message: string) => void
  dismiss: () => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const api = useMemo<ToastApi>(
    () => ({
      success: (text) => setMessage(text),
      error: (text) => setMessage(text),
      dismiss: () => setMessage(null),
    }),
    [],
  )
  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toast message={message} />
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) throw new Error('useToast must be used inside ToastProvider')
  return api
}

export function useOptionalToast(): ToastApi | null {
  return useContext(ToastContext)
}
