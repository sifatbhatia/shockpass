'use client'

import Script from 'next/script'

/* Loads the vendored library scripts once. Wrappers wait for window.SifUI via useSifUI. */
export function SifUIScripts() {
  return (
    <>
      <Script src="/sifui/scripts/library.js" strategy="afterInteractive" />
      <Script src="/sifui/scripts/navigation.js" strategy="afterInteractive" />
    </>
  )
}
