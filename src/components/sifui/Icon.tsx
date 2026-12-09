import { ICONS, type SifUIIconName } from './icons.generated'

type IconProps = {
  name: SifUIIconName
  className?: string
}

export function Icon({ name, className = '' }: IconProps) {
  const icon = ICONS[name]
  if (!icon) return null
  return (
    <svg
      className={`sf-icon${className ? ' ' + className : ''}`}
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.inner }}
    />
  )
}
