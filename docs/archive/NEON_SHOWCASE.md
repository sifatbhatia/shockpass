# Neon-backed showcase

## Connection

The prototype uses database `willcall` in Neon project `turstile` (`autumn-frost-71810034`), branch `br-snowy-lake-apq1lztu`. It does not use or migrate the existing `neondb` database.

Connection configuration and generated application secrets are in ignored `.env.local`. Never print that file or commit it. The authorized Neon CLI obtains the connection directly; no recovered credential stores were opened.

Prisma CLI and Next.js both load the normal Next.js environment configuration. Initial tables were generated from the current Prisma schema into `prisma/showcase-bootstrap.sql` and applied only after verifying that the new database was empty and named `willcall`.

## Modes

- `preview`: original browser-local sample workflow.
- `prototype`, together with `WILLCALL_DATABASE_KIND=showcase` and database `willcall`: real database-backed showcase, with explicit no-charge booking and a disclosed shared organizer identity.
- normal live mode: real configured authentication/payment services are required. Missing configuration must not silently issue paid tickets or substitute sample inventory.

`NEXT_PUBLIC_WILLCALL_MODE=prototype` supplies the corresponding public disclosure, not a credential.

## Showcase inventory

`prisma/seed-showcase.ts` inserts the existing authored After Hours, Soft Focus, and Assembly event definitions, preserving public slugs and artwork. Their IDs use `showcase_` rather than browser-preview `demo_` IDs. It inserts eight ticket tiers and the fixed demonstration organizer `showcase_organizer`.

Historical sales were not copied into the database. Initial sold quantities, bookings, and tickets are zero. An unavailable initial release is locked, not represented as sold to invented buyers. Re-running the seed does not overwrite edits or bookings.

## Transaction boundaries

Prototype bookings use real order, fulfillment, inventory, wallet and check-in handlers. No Stripe request or ticket email is sent in explicit prototype mode. The existing order state machine uses `PAID` to drive fulfillment; a `prototype_nocharge_` payment identifier makes these sandbox bookings identifiable. This state is not evidence of a charge, settlement, or revenue. The UI must disclose that no payment was collected.

Wallet links contain private access tokens; do not log or publish those tokens. QR signing uses a generated application secret rather than a shared development secret.

The shared organizer sign-in is a demonstration identity, not verification of a visitor's email address. Personal-account sign-in and real payment integrations are separate production requirements.

## Evidence

Verified during provisioning: authorized database metadata read-back, real PostgreSQL database identity, table catalog read-back, and seeded inventory counts (three events, eight tiers, no invented historical orders). Prisma schema comparison returned no difference.

The running application's real HTTP/tRPC endpoints were then exercised: event listing, booking creation, exact booking read-back, guest ticket retrieval and rotating QR issuance all succeeded against Neon. One explicitly named prototype connection receipt was created, with no payment or email. Evidence is in `docs/neon-connection-proof.json`; the proof contains no wallet access token or QR secret.

The production application was then exercised through its actual browser sign-in and scanner UI. The signed session returned only `showcase_organizer` with role `ORGANIZER`. The authorized workspace returned Neon inventory. A second explicitly named no-charge prototype admission receipt was created, its real rotating QR token was submitted through the scanner UI, and an exact server read-back returned `CHECKED_IN` with a persisted admission timestamp. Re-submitting the same token returned `ALREADY_SCANNED`. Evidence is in `docs/neon-organizer-proof.json`, without session cookies, wallet access tokens or QR tokens.

The final integration also keeps the signed demo-session label fixed while allowing organizer-profile display-name edits. An isolated auth-guard regression failed before that correction and passed afterward, including rejection of admin roles, changed account email, and disabled prototype mode. A real checkout retry exposed a separate response bug: an existing no-charge order returned its sandbox payment identifier in `clientSecret`. That field is now null in prototype mode; the same idempotent booking was reused successfully without issuing another ticket.

The local production build previously passed. The Cloudflare release is now verified at `https://willcall.siftion.com`: real guest booking read-back, a valid guest ticket and signed rotating QR, actual browser demo sign-in, authorized organizer inventory, and a fresh scanner admission persisted from `VALID` to `CHECKED_IN`. The repeated admission returned `ALREADY_SCANNED`. The two JSON proof files now record this public origin; the organizer proof explicitly records `admissionRecordedThisRun: true`.

Workers compatibility required both a Workers-targeted Prisma WASM module and discarding checked-out PostgreSQL connections after use (`maxUses: 1`). The former Node-targeted compiler failed at runtime; retaining sockets across completed requests caused later requests to hang. The corrected release passed the sequential guest and organizer workflows on the public domain.

These focused results do not establish every editor or onboarding interaction, production identity hardening, Stripe, email delivery, camera hardware support, or Apple Wallet. Release configuration and boundaries are documented in `docs/CLOUDFLARE_DEPLOYMENT.md`.
