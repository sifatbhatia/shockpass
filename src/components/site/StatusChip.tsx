import { eventStatus, type SaleEvent } from '@/lib/ticket-availability'

type StatusChipProps = {
  event: SaleEvent
  className?: string
}

export function StatusChip({ event, className = '' }: StatusChipProps) {
  const status = eventStatus(event)
  const tone =
    status === 'On sale' ? 'sale' : status === 'Coming soon' ? 'soon' : 'muted'
  return (
    <span className={`wc-chip wc-chip--${tone} ${className}`.trim()}>
      {status.toLowerCase()}
    </span>
  )
}
