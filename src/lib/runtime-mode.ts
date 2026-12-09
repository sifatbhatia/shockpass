/** A database-backed sandbox is explicit and must never touch the existing neondb. */
export function isPrototypeRuntime() {
  if (process.env.WILLCALL_MODE !== 'prototype' || process.env.WILLCALL_DATABASE_KIND !== 'showcase') return false
  try { return new URL(process.env.DATABASE_URL || '').pathname === '/willcall' } catch { return false }
}

export function isBrowserPreviewRuntime() {
  return process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL
}
