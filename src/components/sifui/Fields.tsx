import type { ComponentProps, ReactNode } from 'react'

type FieldProps = {
  id: string
  label: ReactNode
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
  className?: string
}

/* Contract markup for sf-field. Pass a native input/textarea/select as children;
   ids for help/error are derived from the field id. */
export function Field({ id, label, hint, error, optional, children, className }: FieldProps) {
  const describedBy = [hint ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
  return (
    <div className={`sf-field${className ? ' ' + className : ''}`} data-describedby={describedBy}>
      <label className="sf-field__label" htmlFor={id}>
        {label}
        {optional ? <span className="sf-field__optional">optional</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-help`} className="sf-field__help">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="sf-field__error" data-sf-error role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

type InputProps = ComponentProps<'input'> & { id: string }

export function Input(props: InputProps) {
  return <input data-sf-input {...props} />
}

type TextareaProps = ComponentProps<'textarea'> & { id: string }

export function Textarea(props: TextareaProps) {
  return <textarea data-sf-input {...props} />
}

type SelectProps = ComponentProps<'select'> & {
  id: string
  options: { value: string; label: string; disabled?: boolean }[]
}

/* Native select inside the sf-select contract wrapper. NOTE: we render the contract
   markup but deliberately omit data-sf-select so SifUI.init never binds it —
   the library's combobox would fight React's controlled value; the styled native select (aligned by --sf-field-inset) is
   the documented no-JS fallback and stays the single source of truth. */
export function Select({ id, options, className, ...rest }: SelectProps) {
  return (
    <div className="sf-select">
      <select id={id} className={`sf-select__native${className ? ' ' + className : ''}`} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
