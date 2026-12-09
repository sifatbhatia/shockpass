'use client'

import { useEffect, useState } from 'react'

export function HoldTimer({ expiresAt }: { expiresAt: Date | string }) {
  const [remaining, setRemaining] = useState('')
  const [state, setState] = useState<'normal' | 'warm' | 'urgent' | 'expired'>('normal')

  useEffect(() => {
    const target = new Date(expiresAt).getTime()
    const tick = () => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setRemaining('0:00')
        setState('expired')
        return
      }
      const totalSeconds = Math.floor(diff / 1000)
      const m = Math.floor(totalSeconds / 60)
      const s = totalSeconds % 60
      setRemaining(`${m}:${s.toString().padStart(2, '0')}`)

      if (totalSeconds <= 30) setState('urgent')
      else if (totalSeconds <= 120) setState('warm')
      else setState('normal')
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [expiresAt])

  const stateStyles = {
    normal: 'text-acid',
    warm: 'wc-muted',
    urgent: 'text-danger',
    expired: 'text-muted line-through',
  }

  return (
    <p className="text-sm text-muted text-pretty font-sans">
      Your ticket is held for{' '}
      <span className={`font-mono font-semibold tabular-nums ${stateStyles[state]}`}>
        {remaining}
      </span>
      . Complete checkout before the timer runs out.
    </p>
  )
}
