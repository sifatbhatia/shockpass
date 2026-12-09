const { chromium } = require('playwright');
const { writeFileSync } = require('node:fs');
(async () => {
  const { createTRPCClient, httpBatchLink } = await import('@trpc/client');
  const { default: superjson } = await import('superjson');
  const origin = process.env.PROOF_ORIGIN || 'http://localhost:3002';
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const api = createTRPCClient({ links: [httpBatchLink({ url: `${origin}/api/trpc`, transformer: superjson,
      fetch: async (url, options) => {
        const headers = new Headers(options?.headers);
        headers.set('cookie', (await context.cookies(origin)).map(c => `${c.name}=${c.value}`).join('; '));
        return fetch(url, { ...options, headers });
      }
    })] });
    await page.goto(`${origin}/auth`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Open demo workspace', exact: false }).click();
    await page.waitForURL('**/dashboard', { timeout: 30000 });
    const session = await (await page.request.get(`${origin}/api/auth/session`)).json();
    if (session.user?.id !== 'showcase_organizer' || session.user?.role !== 'ORGANIZER') throw new Error('Fixed prototype organizer session not confirmed');
    const event = await api.event.getBySlug.query({ slug: 'neon-district-block-party' });
    const workspace = await api.organizer.workspace.query({ eventId: event.id });
    if (!workspace.events.some(e => e.id === event.id)) throw new Error('Neon organizer inventory unavailable');
    const tier = event.ticketTiers.find(t => t.status === 'ON_SALE');
    const order = await api.order.create.mutate({ eventId: event.id, ticketTierId: tier.id, quantity: 1,
      buyerEmail: 'organizer-check@willcall.example', buyerName: 'Prototype admission receipt',
      idempotencyKey: process.env.PROOF_RECEIPT_KEY || 'showcase_organizer_admission_receipt_v1' });
    if (!order.demoCheckout || !order.walletAccessToken || order.clientSecret) throw new Error('Unexpected payment path');
    const booking = await api.order.getByAccessToken.query({ token: order.walletAccessToken });
    if (booking.tickets.length !== 1) throw new Error('Admission receipt missing persisted ticket');
    const ticketId = booking.tickets[0].id;
    const qr = await api.wallet.getRotatingQRGuest.query({ ticketId, accessToken: order.walletAccessToken });
    const before = await api.organizer.workspace.query({ eventId: event.id });
    const startingStatus = before.tickets.find(t => t.id === ticketId)?.status;
    if (!['VALID', 'CHECKED_IN'].includes(startingStatus)) throw new Error('Admission receipt has unexpected status');
    await page.goto(`${origin}/dashboard/events/${event.id}/check-in`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('textbox', { name: 'Ticket QR token' }).fill(qr.token);
    await page.getByRole('button', { name: 'Validate & admit' }).click();
    await page.getByRole('heading', { name: startingStatus === 'VALID' ? 'Admission recorded' : 'Already admitted', exact: true }).waitFor({ timeout: 30000 });
    const after = await api.organizer.workspace.query({ eventId: event.id });
    const persisted = after.tickets.find(t => t.id === ticketId);
    if (persisted?.status !== 'CHECKED_IN' || !persisted.checkedInAt) throw new Error('Admission failed exact server read-back');
    const repeat = await api.scan.validate.mutate({ eventId: event.id, qrToken: qr.token });
    if (repeat.result !== 'ALREADY_SCANNED') throw new Error('Duplicate admission was not rejected');
    const proof = { executedAt: new Date().toISOString(), origin, sessionVerified: true, sessionUserId: session.user.id,
      sessionRole: session.user.role, organizerInventoryReadBack: true, bookingId: booking.id, ticketId,
      browserScannerSubmission: true, checkInVerified: true, startingTicketStatus: startingStatus,
      admissionRecordedThisRun: startingStatus === 'VALID', persistedTicketStatus: persisted.status,
      duplicateAdmissionRejected: true, paymentCollected: false, emailSent: false };
    writeFileSync('docs/neon-organizer-proof.json', JSON.stringify(proof, null, 2) + '\n');
    console.log(JSON.stringify(proof));
  } finally { await browser.close(); }
})().catch(error => { console.error(JSON.stringify({ organizerProofFailed: true, error: error.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g, '[redacted]') })); process.exitCode = 1; });
