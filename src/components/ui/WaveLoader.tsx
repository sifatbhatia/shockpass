'use client'

import type { CSSProperties } from 'react'
import styles from './WaveLoader.module.css'

const BARS = [0, 1, 2, 3, 4]

export function WaveLoader() {
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <span aria-hidden="true">
        <span className={styles.wave}>
          {BARS.map(i => <span key={i} className={styles.bar} style={{ '--ld-step': i } as CSSProperties} />)}
        </span>
      </span>
      <span className={styles.label}>Loading WillCall</span>
    </div>
  )
}
