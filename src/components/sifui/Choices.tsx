import type { ReactNode } from 'react'

type SegmentProps = {
  legend: string
  name: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  className?: string
}

/* One-of-few segmented control: native grouped radios inside the contract track. */
export function Segment({ legend, name, options, value, onChange, className }: SegmentProps) {
  return (
    <fieldset className={`sf-segment${className ? ' ' + className : ''}`}>
      <legend>{legend}</legend>
      <div className="sf-segment__track">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type ChoicesProps = {
  legend: string
  options: { value: string; label: string }[]
  selected: string[]
  onChange: (selected: string[]) => void
  className?: string
}

export function Choices({ legend, options, selected, onChange, className }: ChoicesProps) {
  return (
    <fieldset className={`sf-choices${className ? ' ' + className : ''}`}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="checkbox"
            value={option.value}
            checked={selected.includes(option.value)}
            onChange={(event) => {
              onChange(
                event.target.checked
                  ? [...selected, option.value]
                  : selected.filter((v) => v !== option.value),
              )
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}

type SwitchProps = {
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

export function Switch({ label, checked, onChange, disabled, className }: SwitchProps) {
  return (
    <label className={`sf-switch${className ? ' ' + className : ''}`}>
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span className="sf-switch__track" aria-hidden="true" />
    </label>
  )
}

type DisclosureProps = {
  summary: ReactNode
  children: ReactNode
  open?: boolean
  className?: string
}

export function Disclosure({ summary, children, open, className }: DisclosureProps) {
  return (
    <details className={`sf-disclosure${className ? ' ' + className : ''}`} open={open}>
      <summary>{summary}</summary>
      <div>{children}</div>
    </details>
  )
}
