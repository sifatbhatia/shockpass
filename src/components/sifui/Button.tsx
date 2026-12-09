import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { forwardRef } from 'react'
import { Icon } from './Icon'
import type { SifUIIconName } from './icons.generated'

type Variant = 'primary' | 'secondary' | 'paper' | 'caution' | 'ghost'

type BaseProps = {
  variant?: Variant
  children: ReactNode
  className?: string
  cap?: SifUIIconName
}

function cls(variant: Variant | undefined, className: string | undefined) {
  return `sf-button${variant ? ` sf-button--${variant}` : ''}${className ? ' ' + className : ''}`
}

function Body({ children, cap }: { children: ReactNode; cap?: SifUIIconName }) {
  return (
    <>
      <span>{children}</span>
      {cap ? (
        <span className="sf-button__cap" aria-hidden="true">
          <Icon name={cap} />
        </span>
      ) : null}
    </>
  )
}

type ButtonProps = BaseProps & Omit<ComponentProps<'button'>, 'className' | 'children'>

export function Button({ variant, children, className, cap, type = 'button', ...rest }: ButtonProps) {
  return (
    <button className={cls(variant, className)} type={type} {...rest}>
      <Body cap={cap}>{children}</Body>
    </button>
  )
}

type ButtonLinkProps = BaseProps & {
  href: string
  ariaLabel?: string
  onClick?: ComponentProps<typeof Link>['onClick']
  prefetch?: boolean
}

export function ButtonLink({ variant, children, className, cap, href, ariaLabel, onClick, prefetch }: ButtonLinkProps) {
  return (
    <Link href={href} className={cls(variant, className)} aria-label={ariaLabel} onClick={onClick} prefetch={prefetch}>
      <Body cap={cap}>{children}</Body>
    </Link>
  )
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'className' | 'children' | 'aria-label'> & {
  label: string
  icon: SifUIIconName
  direction?: 'n' | 'e' | 's' | 'w' | 'ne' | 'se' | 'sw' | 'nw'
  /* The keycap swap is for directional arrows only; other glyphs sit still. */
  swap?: boolean
  className?: string
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, direction = 'ne', swap = true, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} className={`sf-button sf-button--icon${className ? ' ' + className : ''}`} type={type} aria-label={label} {...rest}>
      {swap ? (
        <span className={`sf-icon-swap sf-icon-swap--${direction}`} aria-hidden="true">
          <span>
            <Icon name={icon} />
          </span>
          <span>
            <Icon name={icon} />
          </span>
        </span>
      ) : (
        <Icon name={icon} />
      )}
    </button>
  )
})
