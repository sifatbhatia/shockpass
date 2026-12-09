'use client'

import { createContext, useContext } from 'react'

const PortfolioModeContext = createContext(true)

export function PortfolioMode({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  return <PortfolioModeContext.Provider value={enabled}>{children}</PortfolioModeContext.Provider>
}

/** Preview is an explicit runtime choice, not a fallback for an API failure. */
export function usePortfolioMode() {
  return useContext(PortfolioModeContext)
}

/** The prototype uses the real database; it does not use browser-local preview storage. */
export function usePrototypeMode() {
  return process.env.NEXT_PUBLIC_WILLCALL_MODE === 'prototype'
}
