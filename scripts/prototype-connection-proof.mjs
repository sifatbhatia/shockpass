import { createTRPCClient, httpBatchLink } from '@trpc/client'
import superjson from 'superjson'
import { writeFileSync } from 'node:fs'
const origin = process.env.PROOF_ORIGIN || 'http://localhost:3003'
const api = createTRPCClient({ links: [httpBatchLink({ url: `${origin}/api/trpc`, transformer: superjson })] })
try {
  const home = await fetch(origin)
  const html = await home.text()
  if (!home.ok || !html.includes('Upcoming events')) throw new Error('Homepage not ready')
  const result = await api.event.list.query({ limit: 12 })
  if (result.events.length !== 3 || result.events.some(e => !e.id.startsWith('showcase_event_'))) throw new Error('Expected actual showcase database inventory')
  const event = await api.event.getBySlug.query({ slug: 'neon-district-block-party' })
  const tier = event.ticketTiers.find(t => t.status === 'ON_SALE')
  const created = await api.order.create.mutate({ eventId: event.id, ticketTierId: tier.id, quantity: 1, buyerEmail: 'connection-check@willcall.example', buyerName: 'Prototype connection receipt', idempotencyKey: 'showcase_connection_receipt_v1' })
  if (!created.demoCheckout || !created.walletAccessToken || created.clientSecret) throw new Error('Prototype must never request payment')
  const actual = await api.order.getByAccessToken.query({ token: created.walletAccessToken })
  if (actual.id !== created.orderId || actual.tickets.length !== 1) throw new Error('Persisted booking read-back did not match')
  const ticket = await api.wallet.getTicketGuest.query({ id: actual.tickets[0].id, accessToken: created.walletAccessToken })
  const qr = await api.wallet.getRotatingQRGuest.query({ ticketId: ticket.id, accessToken: created.walletAccessToken })
  if (ticket.id !== actual.tickets[0].id || ticket.status !== 'VALID' || !qr.token) throw new Error('Saved pass or signed admission code unavailable')
  const proof = { executedAt: new Date().toISOString(), origin, eventsReadFromAPI: result.events.map(e=>({id:e.id,title:e.title})), databaseBookingReadBack: true, bookingId: actual.id, ticketId: ticket.id, ticketStatus: ticket.status, rotatingQRReturned: true, paymentCollected: false, emailSent: false, sessionVerified: false, checkInVerified: false }
  writeFileSync('docs/neon-connection-proof.json', JSON.stringify(proof,null,2)+'\n')
  console.log(JSON.stringify(proof))
} catch (error) { console.error(JSON.stringify({ connectionProofFailed: true, error: error.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g,'[redacted]') })); process.exitCode=1 }
