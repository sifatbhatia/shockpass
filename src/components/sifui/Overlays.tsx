'use client'

import { forwardRef, type ComponentProps, type ReactNode } from 'react'
import { Icon } from './Icon'
import { useSifUIRef } from './useSifUI'

/* Native dialog with the sf-dialog contract. Use the ref API: showModal()/close().
   The form method=dialog buttons close natively. */
type DialogProps = {
  title: string
  titleId: string
  children: ReactNode
  className?: string
}

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { title, titleId, children, className },
  ref,
) {
  return (
    <dialog ref={ref} className={`sf-dialog${className ? ' ' + className : ''}`} aria-labelledby={titleId}>
      <form method="dialog">
        <h2 id={titleId}>{title}</h2>
        {children}
      </form>
    </dialog>
  )
})

type StepperProps = {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  className?: string
}

/* Contract stepper markup, but value owned by React: no data-sf-stepper hook,
   so the library never binds it — press-and-hold and clamping live in these handlers. */
export function Stepper({ label, value, min, max, onChange, className }: StepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return (
    <div className={`sf-stepper${className ? ' ' + className : ''}`} role="group" aria-label={label}>
      <button
        className="sf-button sf-button--icon"
        type="button"
        aria-label={`decrease ${label}`}
        aria-disabled={value <= min || undefined}
        onClick={() => onChange(clamp(value - 1))}
      >
        <span aria-hidden="true">
          <Icon name="minus" />
        </span>
      </button>
      <input
        className="sf-stepper__input"
        type="number"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        onChange={(event) => {
          const next = Number.parseInt(event.target.value, 10)
          if (Number.isFinite(next)) onChange(clamp(next))
        }}
      />
      <button
        className="sf-button sf-button--icon"
        type="button"
        aria-label={`increase ${label}`}
        aria-disabled={value >= max || undefined}
        onClick={() => onChange(clamp(value + 1))}
      >
        <span aria-hidden="true">
          <Icon name="plus" />
        </span>
      </button>
    </div>
  )
}

type TabsProps = {
  label: string
  tabs: { id: string; label: string; panel: ReactNode }[]
  active: string
  onChange: (id: string) => void
  className?: string
}

/* Contract tabs markup. Panels are all authored visible; when the library's
   navigation.js is initialized it owns selection — we feed it via useSifUI({navigation}).
   React-controlled active state drives the initial aria-selected only. */
export function Tabs({ label, tabs, active, onChange, className }: TabsProps) {
  const ref = useSifUIRef<HTMLDivElement>(true)
  return (
    <div ref={ref} className={`sf-tabs${className ? ' ' + className : ''}`} data-sf-tabs="" onClick={(event) => {
      const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-sf-tab]')
      if (tab?.dataset.sfTab) onChange(tab.dataset.sfTab)
    }}>
      <div className="sf-tabs__list" data-sf-tablist="" role="tablist" aria-label={label} aria-orientation="horizontal">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className="sf-tabs__tab"
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            data-sf-tab={tab.id}
            aria-controls={`panel-${tab.id}`}
            aria-selected={active === tab.id}
            tabIndex={active === tab.id ? 0 : -1}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <section
          key={tab.id}
          className="sf-tabs__panel"
          id={`panel-${tab.id}`}
          data-sf-tabpanel={tab.id}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          tabIndex={0}
        >
          {tab.panel}
        </section>
      ))}
    </div>
  )
}

export function Controls({ children }: { children: ReactNode }) {
  return <div className="sf-controls">{children}</div>
}

export type { ComponentProps }
