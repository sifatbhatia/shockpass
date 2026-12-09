type Stub = {
  name: string
  detail: string
  price: string
  shape: 'chamfer' | 'notch' | 'scallop'
}

const STUBS: Stub[] = [
  { name: 'Early Bird', detail: 'limited release', price: '$35', shape: 'chamfer' },
  { name: 'General', detail: 'standard entry', price: '$45', shape: 'notch' },
  { name: 'VIP', detail: 'priority entry', price: '$85', shape: 'scallop' },
]

/* Three ticket types fanned out, each cut a different way: chamfered corners,
   punched side notches, and a scalloped VIP edge. Decorative only. */
export function TicketStack({ className = '' }: { className?: string }) {
  return (
    <div className={`wc-tks ${className}`.trim()} aria-hidden="true">
      {STUBS.map((stub, index) => (
        <div key={stub.name} className={`wc-tk-wrap wc-tk-wrap--${index + 1}`}>
          <div className={`wc-tk wc-tk--${stub.shape}`}>
            <div className="wc-tk-main">
              <span className="wc-tk-name">{stub.name}</span>
              <span className="wc-tk-detail">{stub.detail}</span>
            </div>
            <span className="wc-tk-price">{stub.price}</span>
            {stub.shape === 'scallop' ? <span className="wc-tk-foot" /> : null}
          </div>
        </div>
      ))}
    </div>
  )
}
