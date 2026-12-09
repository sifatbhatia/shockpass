# Design system

WillCall's interface is built on **SifUI**, the Siftion design system. SifUI is plain HTML, CSS and JavaScript; WillCall vendors it and wraps it for React.

## How it is wired

| Piece | Where | Notes |
| --- | --- | --- |
| Tokens, reset, controls, navigation | `public/sifui/styles/` | Loaded in `src/app/layout.tsx` in SifUI's order: tokens, components, library, navigation |
| Behaviors | `public/sifui/scripts/` | Loaded once by `SifUIScripts`; bound per component with `useSifUI` |
| Typeface | `public/sifui/assets/SifUI-*.woff2` | Weights 400, 500, 600 and 700; Regular and Semibold are preloaded |
| Icons | `public/sifui/assets/icons/` | Generated into `src/components/sifui/icons.generated.ts` |
| React wrappers | `src/components/sifui/` | Same markup and `data-sf-*` hooks as the SifUI snippets |
| WillCall layouts | `public/styles/willcall.css` | Loaded after SifUI; token-only |

`yarn sifui:sync` refreshes the vendored copy from the SifUI repository (set `SIFUI_SOURCE` to its path). `yarn sifui:check` fails when the vendored files differ from the source or were edited by hand.

Where SifUI's own script would fight React state (stepper value, select value), the wrapper renders SifUI's markup and React owns the value.

## Rules

- Four brand colors, through tokens only: Paper, Ink, Signal and Hot. Violet is reserved.
- One Signal (primary) action per view. Hot marks warnings and invalid states. Confirmation is neutral.
- Interface labels are lowercase; headings and body copy are sentence case.
- Nothing visible under 13px. One typeface, no italics.
- Depth comes from the `--sf-elev-*` tokens. No gradients, glows or custom shadows.
- Motion uses SifUI's duration and easing tokens and stops under reduced motion.

## WillCall's own device

The ticket is WillCall's signature shape: a dashed tear line with round notches at each end. It appears on the hero, the footer, the ticket pass and the organizer stubs. Notches take the color of the surface behind them, so the cut-out reads correctly in light and night mode.

## Theme

`data-mode="night"` on `<html>` switches to night mode. The choice is saved in `localStorage` as `willcall:mode`. In night mode Paper and Ink swap, so dark blocks (hero, footer, organizer band) use `--sf-hero` and `--sf-hero-ink`, which stay the same in both themes. The theme toggle crossfades the moon and sun icons in place.
