# WillCall

**Event tickets and organizer tools.** Find a show, check out as a guest, keep the ticket in your wallet, and walk in. Organizers publish events, set ticket types, see their guest list and check people in at the door.

Live preview: **[willcallv2.siftion.com](https://willcallv2.siftion.com/)** (this redesign) — sample events, no real payments.

![WillCall home page](docs/screenshots/willcall-home.png)

| Event and ticket selection | Organizer dashboard | Ticket pass, night mode |
| --- | --- | --- |
| ![Event page](docs/screenshots/willcall-event.png) | ![Dashboard](docs/screenshots/willcall-dashboard.png) | ![Ticket pass](docs/screenshots/willcall-ticket-mobile-night.png) |

## What it does

**For guests**
- Browse events by city and ticket status.
- Pick a ticket type and quantity, then check out without an account.
- Get a ticket pass with a rotating QR code, kept in **My tickets**.

**For organizers**
- Create and edit events with ticket types, prices, allocations and per-order limits.
- See sales per event, search the guest list and export it as CSV.
- Check guests in by scanning or pasting a ticket code. A second scan of the same ticket shows **Already checked in** and records no second entry.

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| API | tRPC 11 with TanStack Query |
| Data | Prisma 7 on PostgreSQL |
| Auth | NextAuth v5 (email, optional Google, Apple and wallet sign-in) |
| Payments | Stripe Payment Element and webhooks (optional) |
| Email | Resend (optional) |
| Interface | [SifUI](#design-system-sifui), vendored, plus one token-only layout stylesheet |
| Deploy | Cloudflare Workers through OpenNext |

## Run it

Needs Node 20.9 or newer and Yarn 1.

```bash
yarn install --frozen-lockfile
yarn dev
```

Open [localhost:3000](http://localhost:3000). With no `DATABASE_URL`, the app runs in **preview mode**: sample events, a sample organizer workspace and bookings saved in the browser. Set `WILLCALL_MODE=preview` to force preview mode while a database is configured.

| Command | What it does |
| --- | --- |
| `yarn dev` | Development server |
| `yarn build` / `yarn start` | Production build and server |
| `yarn lint` | ESLint |
| `yarn test` | Vitest unit tests |
| `yarn slop` | Checks UI copy and CSS for generic AI-design tells |
| `yarn sifui:sync` | Copies the latest SifUI release into `public/sifui/` |
| `yarn sifui:check` | Fails if the vendored SifUI differs from its source |
| `yarn build:cloudflare` / `yarn deploy` | Cloudflare build and deploy |
| `yarn deploy:v2` | Deploy this redesign to [willcallv2.siftion.com](https://willcallv2.siftion.com/) in preview mode |

> On Windows, build from an NTFS drive. Turbopack needs symlinks and junctions that exFAT drives do not support.

## Design system: SifUI

The interface is built on **SifUI**, our own design system (HTML, CSS and a small amount of JavaScript, no framework). It ships the SifUI typeface, the four brand colors (Paper, Ink, Signal, Hot), tokens, controls and motion rules.

- `public/sifui/` — the vendored library. Never edit it by hand; run `yarn sifui:sync`. `VERSION.json` records the source commit and file hashes.
- `src/components/sifui/` — typed React wrappers that render SifUI's exact markup (button, field, select, segment, switch, stepper, dialog, tabs, toast, icons).
- `public/styles/willcall.css` — WillCall's layouts and its ticket device (the perforated tear line and notches). It may only use `var(--sf-*)` tokens: no raw colors, gradients or custom shadows, and no text under 13px.

SifUI rules that shape the product:
- Interface labels are lowercase (`get tickets`, `my tickets`); headings and body copy are sentence case.
- One blue Signal action per view. Hot is for warnings only.
- Light and night themes come from the same tokens; motion is short, finite and respects reduced motion.

See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) for details. Brand rules, logo files and the brand guide live in `public/brand/` and `public/guidelines/`.

## Connect real services

Add values to an uncommitted `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
NEXTAUTH_SECRET="a-random-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
QR_ROTATION_SECRET="another-random-secret"
```

Then run `yarn prisma migrate deploy`. Optional integrations:

| Service | Variables |
| --- | --- |
| Stripe | `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` (webhook at `/api/webhooks/stripe`) |
| Resend email | `RESEND_API_KEY`, `RESEND_FROM` |
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Apple sign-in | `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET` |
| Wallet sign-in | `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` |

More: [production setup](docs/PRODUCTION_SETUP.md) and [Cloudflare deployment](docs/CLOUDFLARE_DEPLOYMENT.md).

## Project layout

```
src/
  app/                 routes (events, checkout, tickets, wallet, dashboard, scan, auth, organizers)
  components/
    sifui/             React wrappers for SifUI
    site/              landing page and event cards
    attendee/          event and ticket building blocks
    operations/        dashboard, editor, guest list, scanner
  lib/                 formatting, demo data, preview store, auth, Stripe, email
  trpc/routers/        event, ticket, order, wallet, organizer, scan, promo, referral, waitlist
prisma/                schema, migrations, seeds
public/sifui/          vendored SifUI (generated)
public/styles/         WillCall layout stylesheet
public/brand/          logos, palette and brand.md
docs/                  setup, architecture, API routes; docs/archive holds older notes
scripts/               SifUI sync and check, slop check, Cloudflare release
```

## Known limits

This is a portfolio product, not a launched service.
- The email sign-in accepts an address without verifying it. Replace it with verified sign-in before storing real customer data.
- Without Stripe configured, connected-mode orders are not payments.
- Preview bookings live in the browser and disappear when site data is cleared.

## Docs

- [Portfolio scope](docs/PORTFOLIO.md) — what the preview shows and what it does not claim
- [Architecture](docs/architecture/overview.md) and [API routes](docs/api/routes.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Production setup](docs/PRODUCTION_SETUP.md) and [Cloudflare deployment](docs/CLOUDFLARE_DEPLOYMENT.md)
- [Archive](docs/archive/README.md) — earlier specs, audits and design directions, kept for history
