'use client'

import { useEffect, useRef, type RefObject } from 'react'

declare global {
  interface Window {
    SifUI?: { init: (root?: Element | Document) => unknown; destroy: (root?: Element | Document) => unknown }
    SifUINavigation?: { init: (root?: Element | Document) => unknown; destroy: (root?: Element | Document) => unknown }
  }
}

function ready(): Promise<void> {
  if (window.SifUI) return Promise.resolve()
  return new Promise((resolve) => {
    let n = 0
    const tick = () => {
      if (window.SifUI || n++ > 200) resolve()
      else setTimeout(tick, 25)
    }
    tick()
  })
}

/* Bind library behaviors inside the referenced subtree after mount, unbind on unmount.
   Idempotent and SSR-safe. navigation: also bind tabs/menus. */
export function useSifUI<T extends Element>(ref: RefObject<T | null>, options?: { navigation?: boolean }) {
  const navigation = options?.navigation ?? false
  useEffect(() => {
    const root = ref.current
    if (!root) return
    let alive = true
    void ready().then(() => {
      if (!alive || !ref.current) return
      window.SifUI?.init(ref.current)
      if (navigation) window.SifUINavigation?.init(ref.current)
    })
    return () => {
      alive = false
      if (!root.isConnected && !document.contains(root)) {
        // detached: destroy still works through the retained reference
      }
      window.SifUI?.destroy(root)
      if (navigation) window.SifUINavigation?.destroy(root)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation])
}

/* Rebind helper: destroy then init when a bound subtree's children were replaced. */
export function rebindSifUI(root: Element | null | undefined, navigation = false) {
  if (!root || typeof window === 'undefined') return
  window.SifUI?.destroy(root)
  window.SifUI?.init(root)
  if (navigation) {
    window.SifUINavigation?.destroy(root)
    window.SifUINavigation?.init(root)
  }
}

export function useSifUIRef<T extends Element>(navigation = false): RefObject<T | null> {
  const ref = useRef<T>(null)
  useSifUI(ref, { navigation })
  return ref
}
