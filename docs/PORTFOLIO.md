# WillCall · implementation scope

## Product and interface

WillCall is an event-ticketing prototype spanning the buyer journey and organizer operations. This portfolio implementation makes the routes readable as one product rather than a component showcase.

The interface uses the existing self-hosted SifUI fonts, Paper and Ink surfaces, Signal for the next action or selection, and Hot for caution. Page layout is authored CSS. Shared buttons, field structure and native disclosure controls provide a consistent interaction vocabulary without replacing product content with design-system examples.

## What can be explored

- Event discovery, event details, ticket selection and the checkout interface.
- A ticket wallet, distinct from optional crypto-wallet account access.
- An organizer workspace with event management and attendee operations.
- A door-scanning interface with ticket lookup and check-in states.
- An organizer explainer linked directly to the workspace. Its allocation table reads the existing sample event tiers and is explicitly labeled as sample inventory.
- An account entry page that separates sample browsing from configured backend sign-in. Preview entry does not collect passwords, invent an identity or create a session.

Preview records and local interactions illustrate the workflow. Sample sold quantities are fixtures, not measured demand, real revenue or customer outcomes. These routes do not establish that a live event has been published or that a ticket has valid admission rights.

## Preview and backend boundary

| Area | Portfolio preview | Existing connected implementation |
| --- | --- | --- |
| Events and tiers | Sample content and local interface state | tRPC procedures and Prisma event/tier records |
| Checkout | Ticket selection and a local example flow | Order creation, pricing, inventory holds and optional Stripe PaymentIntents |
| Ticket wallet | Example ticket details | Session- or access-token-based order/ticket queries |
| Organizer tools | Sample workspace and browser-local operations | Role-gated event, sales, attendee and export procedures |
| Door check-in | Demonstrated lookup and admission states | Authorized scan/manual check-in procedures and scan logs |
| Account entry | Direct links to sample views | NextAuth email credentials, wallet-signature handling and optional Google/Apple providers |

This table describes implementation boundaries, not successful end-to-end verification of third-party services. Local storage is not a shared database. A sample order or ticket is not a financial transaction or entry credential.

## Important limitations

The existing email provider accepts an email address without ownership verification. The connected UI states that limitation instead of calling it a password or magic-link system. New email users receive an attendee role; organizer access is separate and backend-controlled.

The backend retains demo fallbacks. An order can be fulfilled without configured Stripe, and sample event checkout can return synthetic order data. Missing Resend configuration logs ticket email details rather than delivering mail. These behaviors must be isolated or removed for a real ticketing launch.

A launch also requires database migrations, verified authentication, authorization review, payment/webhook validation, wallet-signature review, delivery configuration and operational review of admission, refunds and failure states. This redesign does not certify those areas or modify their backend behavior.

## Evidence and claims

The deliverable is the implemented route system and source code, not a measured performance case study. No conversion lift, checkout latency, instant payout, adoption, uptime or production-readiness result is claimed. Build and review status should be recorded separately from design scope; this document is not a test report.

See the [README](../README.md) for install, development, production-build commands and backend prerequisites. Historical project notes remain untouched and may describe older implementation assumptions.
