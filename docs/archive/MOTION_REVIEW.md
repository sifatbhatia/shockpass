# WillCall motion review

**Implemented:** receipt entrance, mobile-menu open/close transitions, save/copy status fades and native disclosure fades. Hero hover is shorter and fine-pointer-only; its reduced-motion scale is removed. The original read-only review below is retained as the decision record. See `MOTION_IMPLEMENTATION.md` for execution scope.

## Scope

Read-only source review using Emil Kowalski's `emil-design-eng` skill from upstream revision `e8a175de22ae1e49370fc144c1f3bb9aeedf988d`. No application edits, dependency installs, builds or tests were performed for this review.

A pattern sweep covered 70 non-legacy TSX files. Targeted reading covered the homepage, navigation, event ticket picker, preview checkout receipt, organizer disclosures, wallet passes, event editor, scanner, tokens and relevant control styles. This is not a claim that every file was fully reviewed. The live-payment checkout's long JSX line was truncated by the file reader; recommendations do not rely on its unseen portion. Motion feel and performance were not measured.

## Design-engineering findings

The After column is a recommendation, not an implemented change.

| Before | After | Why |
| --- | --- | --- |
| `src/styles/willcall.css:73-74`: featured artwork scales over 500ms on ungated hover. | Shorten to 200ms using the existing `--sf-ease`; restrict hover movement to `(hover: hover) and (pointer: fine)`. | Repeated browsing feedback should be brief; touch taps should not latch a hover effect. |
| `src/styles/willcall.css:174`: the hero's reduced-motion rule removes the transition but does not remove the hover scale. | Set the image transform to `none` under reduced motion as well. | An instant size jump is still movement. |
| `src/styles/library.css:91-96`: arrows translate on both hover and keyboard focus. | Keep the focus ring, but keep the arrow still for keyboard focus. Restrict translating hover arrows to fine pointers. | Focus should be immediate, legible and stable. |
| `src/components/ui/DropNav.tsx:19-22,51`: Escape unmounts the mobile navigation without an explicit focus-return contract. | Return focus to the menu trigger on Escape. Define presence and dismissal before adding an exit transition. | Animation does not repair focus management. |
| `src/styles/library.css:48-53`: buttons already depress by 1px with an inset shadow. | Preserve this treatment rather than adding scale feedback everywhere. | The established Siftion controls already acknowledge presses; redundant movement adds noise. |

## Motion opportunities

Estimated frequency describes the workflow, not measured usage. All suggestions keep controls usable during animation. Keyboard-triggered actions remain instant. Preserve the existing Siftion easing, `--sf-ease: cubic-bezier(.2, .8, .2, 1)`, rather than introducing a competing motion system.

| Priority | Location | Today | Purpose | Frequency | Suggested motion |
| --- | --- | --- | --- | --- | --- |
| 1 | `src/app/events/[slug]/checkout/page.tsx:40-47` | The preview form switches directly to the saved receipt. | Feedback and state indication | Rare per booking | After persistence succeeds, fade the receipt from opacity 0 to 1 with `translateY(6px)` to 0 over 180ms using `--sf-ease`. Do not stagger pass links or move the order amounts. Reduced motion: opacity only, 100ms. Keyboard submission: instant. No artificial saving delay. |
| 2 | `src/components/ui/DropNav.tsx:48-55` | Mobile navigation appears and disappears immediately. | Spatial consistency | Occasional | Once dismissal/focus handling is defined, transition menu content from opacity 0 and `translateY(-6px)` to its settled state over 180ms using `--sf-ease`; exit in 120ms on the same path. Account for the current in-flow header so animation does not introduce a page jump. Retarget an interrupted transition. Reduced motion: opacity only, 100ms. Keyboard activation/dismissal: instant. |
| 3 | `src/components/operations/EventEditor.tsx:50,78,95` | Successful save/copy operations add plain status text. | Feedback | Occasional; near-imperceptible if repeated | Crossfade the existing acknowledgement or a stable-width button label over 160ms using `--sf-ease`, without moving the form. Display success only after persistence or clipboard completion. Retarget repeated changes and retain the acknowledgement until editing or another deliberate action. Reduced motion: opacity only, 100ms. Keyboard: instant. |
| 4 | `src/components/organizers/OrganizersPageView.tsx:99-105` and `src/styles/library.css:450-502` | Informational disclosure text appears immediately. | State indication | Occasional | Keep native details/summary semantics. Fade newly revealed explanatory text over 160ms using `--sf-ease`; keep the summary fixed and avoid scaling paragraphs. Prefer a static fallback over adding a bespoke accordion framework. Reduced motion: opacity only, 100ms. Keyboard opening: instant. |

CSS transitions and `@starting-style` cover the proposed work; WAAPI is available if presence needs programmatic control. None currently justifies installing a spring/gesture library.

## Deliberately rejected

- `src/components/operations/Scanner.tsx:21-44`: no animated admission celebrations, moving scan results or count-up totals. Door work is repetitive and time-sensitive; its result must be immediate.
- `src/components/home/ProductHome.tsx:56-61`: no staggered calendar rows, dancing prices or animated numbers. Buyers are trying to compare dates and costs. Existing selection feedback is enough.
- `src/components/operations/Wallet.tsx:13`: do not blur, scale or animate the QR itself. It is functional media that must remain readable.
- No blanket scroll reveals, poster tilts, cursor-follow effects or page-transition curtains. They do not explain a useful state change and can delay access to the content.

## Recommendation

Start with the receipt confirmation and mobile menu, after fixing the menu's focus contract. Add save/copy acknowledgement next. Keep the homepage and operational data mostly still. The interface needs clearer responses at a few state changes, not continuous movement.

## Sources

- [Emil's design-engineering skill](https://github.com/emilkowalski/skills/blob/e8a175de22ae1e49370fc144c1f3bb9aeedf988d/skills/emil-design-eng/SKILL.md), installed and loaded in the active Hermes profile.
- [Emil's motion-opportunity guidance](https://github.com/emilkowalski/skills/blob/e8a175de22ae1e49370fc144c1f3bb9aeedf988d/skills/find-animation-opportunities/SKILL.md), read from upstream. Its optional local installation was blocked by the scanner; that block was not bypassed.
