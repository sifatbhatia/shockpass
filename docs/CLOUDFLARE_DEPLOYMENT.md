# Cloudflare deployment

## Target

- Public origin: `https://willcall.siftion.com`
- Worker: `willcall`
- Account: `530124a046624db096f4f296574569bf`
- Framework: Next.js, packaged with `@opennextjs/cloudflare`
- Configuration: `wrangler.jsonc` and `open-next.config.ts`
- Database: the isolated Neon `willcall` database, not the existing `neondb`

The custom domain is attached to the production Worker, with HTTPS and preview URLs disabled. Application behavior remains an explicitly disclosed, no-charge portfolio prototype.

## Release

```sh
yarn deploy
```

The release script loads ignored local environment configuration without printing it, verifies the database pathname is `/willcall`, applies the public origin and prototype flags, builds the Worker, removes OpenNext's generated dotenv fallback values, and rejects artifacts containing the private database, session, or QR-signing values. Wrangler receives those values through a temporary ignored secrets file, which is removed in a `finally` block.

To package without uploading:

```sh
yarn build:cloudflare
```

`deploy-built` is a recovery option for an already successful Cloudflare build. It must not be used for stale artifacts after source changes.

## Prisma runtime

The Prisma generator targets `workerd`. The Node-targeted generator compiles the query compiler with `new WebAssembly.Module()` at request time, which Cloudflare Workers rejects. The Workers-targeted generator emits a static WASM module import that OpenNext and Wrangler can package.

`@prisma/client` is kept in `serverExternalPackages` so the adapter can select its Workers-specific package entrypoints. The application routes still use Next.js's Node.js runtime with Cloudflare's `nodejs_compat` flag; do not convert them to Next.js Edge routes.

A successful upload is not proof that the database or organizer session works. Verify the public origin through the existing credential-free connection and organizer proof scripts:

```sh
PROOF_ORIGIN=https://willcall.siftion.com node scripts/prototype-connection-proof.mjs
PROOF_ORIGIN=https://willcall.siftion.com node scripts/prototype-organizer-proof.cjs
```

These scripts reuse deliberately named, idempotent showcase receipts. They do not charge a payment, send email, or publish wallet tokens, QR tokens, or session cookies. The organizer proof checks the current persisted admission state and rejects duplicate admission.

## Current release

- Active version: `c65f3295-8c0c-40a3-81cc-8e35f8e63494`
- Deployment created: `2026-10-10T22:09:18.988Z`
- Traffic allocation: 100%, confirmed with Wrangler deployment read-back

The hamburger trigger now declares its native popover-target relationship and cancels the default button action before the existing manual handler toggles the menu. This prevents light-dismiss from closing it immediately before the close click, which previously reopened it. The generic 4px horizontal hover nudge was removed from both `library.css` and `motion.css`, preserving button surfaces and pressed states.

Public Edge checks passed for closing with a mouse click and an emulated touch tap. Theme icons, hamburger icons and action-arrow caps retain `transform: none` before and after hover. These were targeted checks of the reported behaviors, not a broader test suite or lint pass. Evidence is in `docs/menu-hover-proof.json`; no database write proofs were repeated.

The guarded production release passed with exit code 0. Minimum sampled free physical memory was 5.15 GB and peak aggregate job commit was 2.95 GB, with two build workers and two logical processors. The memory guard did not trigger.

A subsequent fresh local `yarn build` passed with exit code 0 at `2026-10-10T22:22:29.940920Z`, after all menu/hover source edits. Compilation, TypeScript checking and generation of all 16 static pages completed. The run used the same two-worker, two-processor guard; minimum sampled free RAM was 5.31 GB and peak job commit was 2.15 GB. The existing nonfatal Prisma/Turbopack WASM file-pattern warning remains. This verification did not run tests/lint or redeploy the Worker.

## Earlier 404 release

- Version: `4e245c7f-1c2b-4606-beae-25f844fe6a63`
- Deployment created: `2026-10-10T18:55:36.848Z`
- Traffic allocation: 100% to this version, confirmed with Wrangler deployment read-back
- Includes the interactive tearable-ticket 404 at an unknown route such as `/backstage`

The production build, TypeScript compilation, Worker packaging, secret scan and upload completed. The public 404 returned HTTP 404 and a `noindex` directive. Its deployed browser render was inspected at desktop and mobile sizes. Dragging the paper tears it; reset restores it; keyboard activation transfers focus to reset; reduced-motion activation is instantaneous; the revealed panel navigates to `/events`. No booking or organizer database writes were re-run for this visual change.

A fresh local `yarn build` also passed with exit code 0 at `2026-10-10T20:08:02.133042Z`. It completed compilation, TypeScript checks and static generation using two workers. The resource-guarded run restricted the build tree to two logical processors, set a 2 GB per-process Node heap limit and a 5 GB aggregate Windows Job Object commit limit. Minimum sampled free physical memory was 3.99 GB; peak job commit was 3.90 GB. The memory guard did not trigger. This verification did not redeploy the Worker, run tests/lint or repeat database writes. The existing nonfatal Prisma/Turbopack WASM file-pattern warning remains.

## Earlier verified backend release

- Version: `234a9dfb-1feb-459d-939f-d442cd08228b`
- Deployment: `d406b186-6c0e-48e9-aa31-c1eaf828075d`
- Deployment created: `2026-10-10T17:29:45.328996Z`
- Traffic allocation: 100% to this version
- Custom domain read-back: enabled, production service `willcall`, preview URLs disabled

The production build, Wrangler packaging, secret scan and upload completed successfully. Public HTTPS checks returned 200 for the homepage, its referenced CSS, and the After Hours event detail route. The root response includes the requested Wave loading fallback and does not contain the previous opening slogan.

The guest proof passed on the public origin at `2026-10-10T17:29:58.540Z`: three real showcase events, an existing idempotent no-charge booking read back from Neon, a valid saved ticket, and a signed rotating QR. The browser organizer proof passed at `2026-10-10T17:30:52.677Z`: shared limited-role sign-in, authorized inventory, a fresh no-charge receipt, scanner submission, exact `VALID` to `CHECKED_IN` read-back, and duplicate rejection. Credentials and tokens are excluded from both JSON proof files.

The PostgreSQL adapter uses `maxUses: 1` to discard checked-out connections rather than reuse sockets belonging to a completed Worker request. This corrects the failure where the first database query succeeded but subsequent requests hung. The public workflows passed after deployment of this correction.

For a fresh, repeatable deployment admission receipt, run:

```sh
PROOF_ORIGIN=https://willcall.siftion.com PROOF_RECEIPT_KEY=showcase_cloudflare_admission_receipt_v1 node scripts/prototype-organizer-proof.cjs
```

The first successful run records a new admission; later runs reuse that receipt and verify its existing admission and duplicate rejection. The evidence distinguishes those states with `startingTicketStatus` and `admissionRecordedThisRun`.

## Boundaries

Public deployment does not establish production personal-account verification, paid Stripe transactions, email delivery, camera hardware compatibility, or Apple Wallet issuance. Those integrations are separate from the no-charge showcase.
