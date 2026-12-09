# Motion implementation

## Changes

- Public page arrival: 220ms title entrance and 260ms hero/event-poster entrance, including pointer navigation between pages. Content remains visible and usable during hydration; there are no scroll reveals or exit delays. Keyboard navigation is instant. Wallet, ticket-pass and check-in pages are excluded, and calendar rows/prices are not entrance targets.
- Local booking receipt: 180ms opacity entrance with a 6px vertical offset, only after browser persistence succeeds. Order totals and pass links are not independently staggered or delayed.
- Mobile navigation: native non-modal auto popover, 180ms entry and 120ms exit using CSS transitions. It overlays rather than pushes the page. Escape returns focus to the trigger; keyboard opening focuses the first link. Outside-pointer dismissal, route changes and desktop resizing close it.
- Save/copy acknowledgements: shared 160ms opacity feedback in the local event editor, public event sharing, event workspace and wallet. Existing success/error messages and async persistence/clipboard handlers are preserved.
- Organizer disclosure: 160ms content fade on pointer opening, retaining native details/summary behavior.
- Hero artwork: hover shortened to the existing 200ms interaction token and gated to fine pointers. No hover scale under reduced motion.
- Keyboard activation: new state-change motion is skipped. Reduced motion uses 100ms opacity-only feedback with no positional offset. Preference changes settle active feedback animations.
- Existing Siftion press depth, font, colors and easing remain. No animation dependency was added. Calendar rows, prices, QR codes and scanner results received no animation.

## Execution evidence

- Fresh production build and TypeScript completed successfully with `npm run build`.
- Restarted only the process verified to own this project's port 3002. Preview is available at `http://localhost:3002`.
- A scratch Playwright probe used isolated browser storage and actual app handlers. It observed mobile pointer entry at 180ms, instant keyboard opening with focus inside, Escape focus return, outside dismissal, and reduced-motion entry at 100ms without a transform.
- Actual native disclosure opening invoked a 160ms opacity animation. Keyboard toggling did not invoke it.
- Created explicitly labeled local-only preview bookings through the form. Pointer receipt invoked 180ms/6px motion, keyboard receipt invoked no animation, and reduced-motion receipt invoked 100ms opacity-only motion. Browser storage was read back to confirm persistence.
- Saving a sample event workspace invoked the 160ms status fade and displayed the existing local-only save acknowledgement.
- No page errors were observed in that focused execution. A settled 390px touch-emulated menu rendered opaque and without horizontal document overflow.

## Scope and gaps

This was focused implementation execution, not a broad QA or test-suite run. The first outside-dismiss assertion read React's expanded state before the native queued toggle event was handled; waiting on both native closure and the rendered attribute passed without application changes. Clipboard branches were wired to the same exercised feedback component but were not invoked, to avoid overwriting the host clipboard. Live payment/authentication, physical-device behavior, legacy route motion and cross-browser performance remain outside this work.

The original choices and rejected decorative effects are recorded in `MOTION_REVIEW.md`.
