# WillCall — Brand rules

How WillCall looks and sounds. For anyone making something with the name on it: an event page, a poster, a ticket, a post, a deck. Use what is here as it is set out, so everything feels like it came from the same counter.

Sources: the Penpot page "willcall Brand Guidelines" including its "WillCall — Brand snapshot" board (the current branding), the live site at willcall.siftion.com (its CSS tokens), and the repo README ("authored CSS, shared controls and self-hosted SifUI fonts"). The repo's `DESIGN.md` and `PRODUCT.md` are marked historical (an earlier "Lit Gallery" direction in Fraunces, blush and lavender on black) and are not used. Where sources disagree, the last section says which one wins.

## The idea

WillCall is a ticketing platform that treats every seat like it matters. Buy in a few taps, keep tickets in your wallet, transfer or resell without the runaround. The site calls it "Event tickets and organizer tools." The aim is to make ticketing feel immediate: find the show, pick the seat, be done. No dark patterns, no surprise fees at the last step. The vision is a ticket counter that respects fans and organizers alike: honest prices, fast checkout, and tickets that live where you expect them.

## Logo

Three pieces of vector artwork, all supplied, none ever retyped.

- **Ticket logo (logomark)** — a ticket stub drawn as a bold outline with notched sides and a perforation column of three slots. The universal shape of admission; the perforation marks the tear line, the moment a ticket becomes a memory. Compact, modular, precise, never sharp or aggressive. Files: `willcall-logo-ticket.svg` (currentColor), `-ink.svg`, `-paper.svg`.
- **Wordmark** — "WillCall", a bold, rounded geometric drawn for the brand. Files: `willcall-logo-wordmark.svg`, `-ink.svg`, `-paper.svg`.
- **Lockup** — the ticket logo and the wordmark side by side, horizontal and unreversed, for when the brand needs its full introduction. Files: `willcall-logo-lockup.svg`, `-ink.svg`, `-paper.svg`.

How the lockup is built (optical, not just geometric):

- The ticket is exactly as tall as the capital W: its top edge sits on the top of the W and its bottom edge on the baseline of the letters. It is not as tall as the ascenders of the l's.
- The gap between the ticket and the W is a little under one stem width of the wordmark (about 85%). The W leans away, so it is measured at its leftmost point.
- Numbers, for a lockup 1471 units wide: wordmark 1068 × 232, ticket 366 × 209, gap 37.

Rules:

- Ink or Paper only. Ink `#151515` on Paper, Paper `#EFEEE9` on Ink or on a Signal field.
- Clear space: the height of the logomark's inner aperture on every side. Nothing else enters it.
- Minimum size: logomark 32 px on screen or 8 mm in print; full lockup 180 px wide on screen or 24 mm in print.
- Placement: on the primary grid, usually top left. In product surfaces use the logomark alone when space is tight; use the full lockup on marketing, onboarding and documents.
- Never retype the name in a font, stretch, rotate, outline or recolor the artwork, and never rebuild the lockup by eye: use the lockup file.

## Color

Four brand colors, one rule: Signal is the primary brand field, Paper is the light surface, Ink is text and foreground detail. Do not introduce additional brand colors without a clear functional role.

| Name | Hex | Role |
|---|---|---|
| Paper | `#EFEEE9` | The light surface. The default page. |
| Ink | `#151515` | Text and foreground detail. |
| Signal | `#3F4DFF` | The primary brand field and primary action (the blue pill button), focus. |
| Hot | `#FF6547` | Urgency and warning feedback. Ink text sits on it. |

The product also carries supporting tokens (from the live site's CSS):

| Name | Hex | Role |
|---|---|---|
| Hero | `#050505` | Dark hero panels behind event artwork; Paper text. |
| Violet | `#CDBBFF` | Soft accent fill. |
| Panel | `#E3E1D9` | Raised surfaces, secondary buttons. |
| Line | `#C9C7BE` | Hairlines and rules. |
| Muted | `#6E6D68` | Secondary text. |
| Faint | `#A5A39B` | Decoration and disabled glyphs only. |
| Warning text | `#A83620` | Warning copy on Paper. |
| White | `#FFFFFF` | Text on Signal. |

Measured pairs (WCAG contrast):

- Ink on Paper 15.7:1, on Panel 13.9:1 — use anywhere.
- Paper on Hero 17.5:1 — use anywhere.
- White on Signal 5.6:1 — buttons and labels.
- Signal on Paper 4.9:1 — links and signal text.
- Ink on Hot 6.3:1, Ink on Violet 10.6:1 — the only text that sits on those fills.
- Warning text on Paper 5.6:1.
- Muted on Paper 4.46:1 — a hair under AA for body text (4.5:1); keep it for large or non-essential text. Muted on Panel 4.0:1 fails body text.
- Never as text: Hot on Paper 2.5:1, Faint on Paper 2.2:1, Violet on Paper 1.5:1. Line on Paper 1.5:1 is for hairlines only.

## Typography

- **Tobias** — expression: display, H1 and H2 (hero headlines and section titles).
- **SifUI** — functionality: H3 and H4, body, controls, navigation, checkout, dashboard, prices and metadata. The site ships it as "SifUI" in four weights: Regular 400, Medium 500, Demi-Bold 600, Bold 700.
- No third typeface.

Scale, from the brand snapshot (size in px, line-height as a multiple):

| Style | Face | Size | Line height |
|---|---|---|---|
| Display | Tobias Regular | 80–112 | 0.95 |
| H1 | Tobias Regular | 56–72 | 1.0 |
| H2 | Tobias Regular | 36–48 | 1.05 |
| H3 | SifUI 600 | 24–28 | 1.2 |
| H4 | SifUI 600 | 18–20 | 1.3 |
| Body | SifUI 400 | 16 | 1.5 |
| Small | SifUI 400 | 14 | 1.45 |
| Controls | SifUI 500 | 14 | 1.25 |
| Metadata | SifUI 500 | 12 | 1.4 |

Tracking from the product: body 0.01em, display −0.005em, small uppercase labels ("kickers") 0.08em. Sample lines from the snapshot: "Tonight in your city", "Doors open at seven", "Featured this week", "General admission", "Your tickets live in your wallet, ready at the door.", "Transfer or resale in one tap", "Add to wallet", "ORDER WC-2049 · 8:00 PM". Don't center align except as a deliberate exception, and don't pile on shadows.

## Shape and layout

From the product: content up to 1440 px on a 12-column grid, gutter `clamp(1.25rem, 4vw, 4.5rem)`, section spacing `clamp(4rem, 8vw, 8rem)`. Buttons are pills (999 px); ghost buttons are square, underlined text with an arrow; icon buttons are round. Fields 9 px, dialogs 18 px, toasts 12 px, segmented controls 11 px with 7 px options. Panels are square and ruled, not boxed. Event artwork is the only imagery; the interface stays Paper and Ink.

## Motion

Easing `cubic-bezier(0.2, 0.8, 0.2, 1)`. Fast 160 ms, base 360 ms, slow 760 ms. Interactive states 200 ms, fields 180 ms, lists 500 ms, async work 900 ms. Under `prefers-reduced-motion` every duration is 0.

## Voice

Clear, direct, capable, warm. Plain words; say what happens; say the useful thing first; no hype or filler; precise about formats, limits, progress and errors; friendly without becoming cute; respect the task.

- Labels in the product: "Explore events", "My tickets", "For organizers", "Organizer workspace", "Door check-in", "View event", "Sign in".
- "Organize an event. Publish an event, manage ticket allocations and check in attendees."
- Demo notice: "Fictional events, Neon-backed bookings. No payment taken."

## Files

`public/brand/`: `willcall-logo-lockup`, `willcall-logo-ticket`, `willcall-logo-wordmark` (each as `.svg`, `-ink.svg`, `-paper.svg`), `willcall-app-icon.svg`, `palette.css`, `palette.json`. Fonts in `public/sifui/assets/`: `SifUI-Regular`, `-Medium`, `-Semibold`, `-Bold` (.woff2). Tobias is not in the repo.

## Reconciled

- The Penpot page is the current branding; the live site supplies the tokens. Its four brand colors match the deck exactly.
- The deck's "Type Scaling" board (64, 48, 36, 24 px) and its "Brand Values" board (Local first, Sharp tools, Fast by default, Quietly playful, "Files stay on the device") are template or another product's content, so neither is used here. The brand snapshot's scale is used instead. Confirm before values are added.
- Tobias is named in the deck and snapshot but the live site sets its headlines in SifUI and the repo has no Tobias file, so Tobias is documented as the intended expression face, not as shipped. The deck's "SifUI" is the site's "SifUI".
- The deck's ticket logo (bold outline, three slots) differs from the thinner stroked ticket in the live header. The guide documents the deck's.
- The repo's older `public/brand/` PNG and WebP set (a ticket-stub emblem with a serif wordmark) is not in the deck and is not documented as current. `DESIGN.md`, `PRODUCT.md` and `ASSETS-BRIEF.md` describe the earlier Lit Gallery prototype. The separate project in `veyra-workspace/willcall-redesign` is that prototype and is not used.
