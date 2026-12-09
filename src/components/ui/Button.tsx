'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Button as SifUIButton, ButtonLink } from '@/components/sifui/Button'

type LegacyVariant = 'primary' | 'secondary' | 'ghost' | 'caution' | 'hot' | 'electric' | 'outline'
type Props = {
  variant?: LegacyVariant
  className?: string
  children: ReactNode
  href?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: ComponentProps<'button'>['onClick']
  showArrow?: boolean
}

/* Compatibility adapter for older call sites. Prefer @/components/sifui/Button in new code. */
export function Button({
  variant = 'primary',
  className,
  children,
  href,
  type = 'button',
  disabled,
  onClick,
  showArrow = false,
}: Props) {
  const mapped = variant === 'hot' || variant === 'electric' ? 'caution' : variant === 'outline' ? 'secondary' : variant
  const cap = showArrow ? ('arrow-right' as const) : undefined
  if (href) {
    return (
      <ButtonLink href={href} variant={mapped} className={className} cap={cap}>
        {children}
      </ButtonLink>
    )
  }
  return (
    <SifUIButton type={type} variant={mapped} className={className} disabled={disabled} onClick={onClick} cap={cap}>
      {children}
    </SifUIButton>
  )
}
