// WillCall brand.config.mjs — the source of the guide. Edit this, then rebuild:
//   node ~/.agents/skills/brand-guidelines/template/build.mjs public/guidelines/brand.config.mjs
const SIF = "'SifUI', -apple-system, BlinkMacSystemFont, 'Segoe UI', ui-sans-serif, system-ui, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";

export default {
  name: 'WillCall',
  tagline: 'Brand guidelines',
  description: 'How WillCall looks and sounds: logo, color, type, motion, interface and voice.',
  overview: 'WillCall is a ticketing platform for live events, with tickets, a wallet and organizer tools. This guide covers how it looks and sounds.',
  updated: '2026-12-09',
  base: '/guidelines/',
  publicDir: '..',
  defaultTheme: 'light',
  chip: '/brand/willcall-app-icon.svg',
  heroLogo: false,
  favicon: '/brand/willcall-app-icon.svg',
  brandFile: '/brand/brand.md',
  preload: ['/sifui/assets/SifUI-Regular.woff2', '/sifui/assets/SifUI-Semibold.woff2'],
  fonts: [
    { family: 'SifUI', src: '/sifui/assets/SifUI-Regular.woff2', weight: '400' },
    { family: 'SifUI', src: '/sifui/assets/SifUI-Medium.woff2', weight: '500' },
    { family: 'SifUI', src: '/sifui/assets/SifUI-Semibold.woff2', weight: '600' },
    { family: 'SifUI', src: '/sifui/assets/SifUI-Bold.woff2', weight: '700' },
  ],
  type: { display: SIF, text: SIF, mono: MONO, displayWeight: 500, displayTracking: '-0.005em', displayTransform: 'none', labelWeight: 600, labelTracking: '0.08em' },
  motion: { ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fast: 160, base: 360, slow: 760, hero: 760 },
  radius: 4,

  colors: {
    Paper: '#EFEEE9', Ink: '#151515', Signal: '#3F4DFF', Hot: '#FF6547',
    Hero: '#050505', Violet: '#CDBBFF', Panel: '#E3E1D9', Line: '#C9C7BE',
    Muted: '#6E6D68', Faint: '#A5A39B', 'Warning text': '#A83620', White: '#FFFFFF',
  },

  // Light is the product. Dark comes from the live site's [data-mode=night] tokens.
  theme: {
    light: {
      canvas: 'Paper', rail: '#E9E6DE', surface: '#F6F4EF', tile: 'Panel', tile2: '#D9D7CE',
      fill: 'color-mix(in srgb, #151515 5%, transparent)', fill2: 'color-mix(in srgb, #151515 9%, transparent)',
      ink: 'Ink', ink2: '#3E3D39', ink3: '#575650', ink4: 'Faint',
      line: 'Line', line2: '#B9B7AE',
      focus: 'Signal', accentFill: 'Signal', accentInk: 'White',
      band: 'Panel', band2: '#D9D7CE', bandHover: '#CFCDC4',
      heroBg: 'Hero', heroInk: 'Paper',
      okBg: 'Signal', okInk: 'White', badBg: 'Hot', badInk: 'Ink',
      swLine: 'color-mix(in srgb, #151515 14%, transparent)',
      shadowPop: '0 0 0 1px rgba(21,21,21,.07), 0 2px 6px rgba(21,21,21,.06), 0 10px 24px -12px rgba(21,21,21,.28)',
    },
    dark: {
      canvas: '#151515', rail: '#1B1B19', surface: '#22221F', tile: '#22221F', tile2: '#2A2A26',
      fill: 'color-mix(in srgb, #EFEEE9 6%, transparent)', fill2: 'color-mix(in srgb, #EFEEE9 10%, transparent)',
      ink: '#EFEEE9', ink2: '#C9C7BE', ink3: '#AAA89F', ink4: '#74736C',
      line: '#3D3C38', line2: '#4C4B45',
      focus: '#9DA5FF', accentFill: 'Signal', accentInk: 'White',
      band: '#22221F', band2: '#2A2A26', bandHover: '#33332E',
      heroBg: 'Hero', heroInk: 'Paper',
      okBg: 'Signal', okInk: 'White', badBg: 'Hot', badInk: 'Ink',
      swLine: 'color-mix(in srgb, #EFEEE9 14%, transparent)',
      shadowPop: '0 0 0 1px rgba(255,255,255,.07), 0 2px 6px rgba(0,0,0,.35), 0 10px 24px -12px rgba(0,0,0,.6)',
    },
  },

  // The cover is a ticket: the wordmark on the main part, a perforated tear line with punched notches, the title on the stub.
  hero: {
    art: {
      style: 'inset:0',
      html: `<style>
        .wc-band{position:absolute;left:0;right:0;top:0;bottom:calc(64px + 1.84 * clamp(56px,14cqw,190px))}
        .wc-band img{position:absolute;right:6%;top:0;bottom:0;margin:auto 0;width:clamp(180px,38%,520px);height:auto}
        .wc-tear{position:absolute;left:0;right:0;bottom:calc(64px + 1.84 * clamp(56px,14cqw,190px));height:0}
        .wc-tear i{position:absolute;left:36px;right:36px;top:-1px;height:2px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(239,238,233,.4) 0 12px,transparent 12px 24px)}
        .wc-tear b{position:absolute;top:-18px;width:36px;height:36px;border-radius:50%;background:var(--canvas)}
        .wc-tear b:first-child{left:-18px}.wc-tear b:last-child{right:-18px}
      </style>
      <div class="wc-band"><img src="/brand/willcall-logo-wordmark-paper.svg" alt=""></div>
      <div class="wc-tear"><b></b><i></i><b></b></div>`,
    },
  },

  pages: [
    {
      file: 'index.html', nav: 'Introduction', title: 'Brand\nGuidelines', cover: true,
      sections: [
        { id: 'overview', eyebrow: 'Overview', lead: 'WillCall is a ticketing platform that treats every seat like it matters. Buy in a few taps, keep tickets in your wallet, transfer or resell without the runaround. The site calls it “Event tickets and organizer tools.” This guide shows how it looks and how it sounds.' },
        { id: 'the-idea', label: 'The idea', body: 'A ticket counter that respects fans and organizers alike: honest prices, fast checkout, and tickets that live where you expect them. Find the show, pick the seat, be done. No dark patterns, no surprise fees at the last step.' },
        {
          id: 'what-we-stand-for', label: 'What we stand for', body: 'Four commitments sit behind every decision, from an event page to a door scan.',
          inbody: { type: 'numbered', items: [
            { t: 'Immediate', d: 'Make ticketing feel immediate: find the show, pick the seat, be done.' },
            { t: 'Honest', d: 'Honest prices, no surprise fees at the last step, no dark patterns.' },
            { t: 'Portable', d: 'Tickets live where you expect them — your wallet — and transfer or resell without the runaround.' },
            { t: 'For both sides', d: 'A counter that respects fans and organizers alike.' },
          ] },
        },
        { id: 'about', label: 'About this guide', body: 'This guide is for anyone making something with the WillCall name on it: an event page, a poster, a ticket, a post, a deck. Use the colors, typefaces, logo files and voice as they are set out here, so everything feels like it came from the same counter.' },
        { id: 'contact', label: 'Contact', body: 'Not sure a file or a use is right? Ask the team before you guess — the artwork is not a starting point for edits.' },
        { id: 'for-ai', label: 'For AI', body: 'Designing with AI? Give it the brand file: <a href="/brand/brand.md">/brand/brand.md</a>. It holds every rule and links to every file.' },
      ],
    },
    {
      file: 'strategy.html', nav: 'Strategy', title: 'Strategy',
      sections: [
        { id: 'overview', label: 'Overview', body: 'WillCall is one idea: a ticket counter, rebuilt for the phone in your pocket. Buying, holding, transferring and reselling tickets is one short flow, for fans on one side and organizers on the other.' },
        { id: 'mission', label: 'Mission', body: 'Make ticketing feel immediate: find the show, pick the seat, be done. We would rather be the counter people trust twice than the platform they fight once.' },
        {
          id: 'positioning', label: 'Positioning', body: 'Where WillCall sits, in four lines.',
          inbody: { type: 'kv', items: [
            ['For', 'Fans buying tickets, and organizers publishing and checking them in'],
            ['It is', 'Event tickets and organizer tools in one platform'],
            ['Unlike', 'A checkout that ends in surprise fees and a PDF in your inbox'],
            ['Because', 'Buying, the wallet pass and the door scan are one flow'],
          ] },
        },
        {
          id: 'brand', label: 'The counter, drawn', body: 'The identity is the ticket itself: a bold outlined stub with a perforation column of three slots — the universal shape of admission, the tear line where a ticket becomes a memory. Paper, Ink and one Signal blue. Compact, modular, precise, never sharp or aggressive.',
        },
        { id: 'a-note', label: 'A note on sources', body: 'Two boards in the deck read like another product’s content and are not used: “Brand Values” (Local first, Sharp tools, Fast by default, Quietly playful, “Files stay on the device”) and “Type Scaling” (64, 48, 36, 24 px) — the brand snapshot’s scale is used instead. Confirm before either is added. The separate Fraunces/blush-on-black Willcall concept is a different brand entirely.' },
      ],
    },
    {
      file: 'logo.html', nav: 'Logo', title: 'Logo',
      sections: [
        {
          id: 'logos', label: 'Logos', body: 'Three pieces of vector artwork, all supplied, none ever retyped. The lockup — the ticket logo and the wordmark side by side — is for when the brand needs its full introduction. The ticket logomark is a bold outline with notched sides and a perforation column of three slots — compact, modular, precise, never sharp or aggressive. The wordmark is “WillCall” in a bold, rounded geometric drawn for the brand. Ink on Paper, Paper on Ink or on a Signal field — those are the only pairings.',
          show: [
            { type: 'logo', label: 'Lockup — the full introduction', variants: { Light: { src: '/brand/willcall-logo-lockup-ink.svg', bg: 'Paper' }, Dark: { src: '/brand/willcall-logo-lockup-paper.svg', bg: 'Ink', dark: true } } },
            { type: 'group', blocks: [
              { type: 'logo', label: 'Ticket logo — the logomark', variants: { Light: { src: '/brand/willcall-logo-ticket-ink.svg', bg: 'Paper' }, Dark: { src: '/brand/willcall-logo-ticket-paper.svg', bg: 'Ink', dark: true } } },
              { type: 'logo', label: 'Wordmark', variants: { Light: { src: '/brand/willcall-logo-wordmark-ink.svg', bg: 'Paper' }, Dark: { src: '/brand/willcall-logo-wordmark-paper.svg', bg: 'Ink', dark: true } } },
            ] },
          ],
        },
        { id: 'the-pieces', label: 'The pieces', body: 'The perforation column is the point: it marks the tear line, the moment a ticket becomes a memory. Use the logomark alone when space is tight — product surfaces, avatars, the app icon — and the full lockup when the brand needs its introduction: marketing, onboarding, documents. A note on sources: the deck’s ticket logo — the bold outline with three slots documented here — differs from the thinner stroked ticket in the live site header; this guide documents the deck’s.' },
        {
          id: 'the-lockup', label: 'How the lockup is built', body: 'Optical, not just geometric — and never rebuilt by eye: use the lockup file.',
          inbody: { type: 'numbered', items: [
            { t: 'Cap height, not ascenders', d: 'The ticket is exactly as tall as the capital W: its top edge sits on the top of the W and its bottom edge on the baseline of the letters — not as tall as the ascenders of the l’s.' },
            { t: 'A little under one stem width of air', d: 'The gap between the ticket and the W is a little under one stem width of the wordmark (about 85%). The W leans away, so it is measured at its leftmost point.' },
            { t: 'The numbers', d: 'For a lockup 1471 units wide: wordmark 1068 × 232, ticket 366 × 209, gap 37.' },
          ] },
        },
        {
          id: 'clear-space', label: 'Clear space', body: 'Leave space equal to the height of the logomark’s inner aperture on every side. Nothing else enters it.',
          show: { type: 'clearspace', src: '/brand/willcall-logo-ticket-ink.svg', srcDark: '/brand/willcall-logo-ticket-paper.svg', unit: 'calc(min(46cqw, 440px) * 0.46)', mark: 'Signal', label: 'x = the aperture height' },
        },
        {
          id: 'minimum-sizes', label: 'Minimum sizes', body: 'Below these sizes the perforation slots and the notches close up.',
          inbody: { type: 'table', head: ['Version', 'Smallest', 'Where'], rows: [
            ['Logomark', '32 px · 8 mm in print', 'Product surfaces, avatars, app icon'],
            ['Full lockup', '180 px wide · 24 mm in print', 'Marketing, onboarding, documents'],
          ] },
        },
        {
          id: 'placement', label: 'Placement', body: 'Three habits keep the logo calm.',
          inbody: { type: 'numbered', items: [
            { t: 'Top left, on the grid', d: 'Place the lockup on the primary grid, usually top left.' },
            { t: 'Logomark when tight', d: 'In product surfaces — headers, avatars, the app icon — use the ticket alone.' },
            { t: 'Lockup when introducing', d: 'Marketing, onboarding and documents get the full lockup.' },
          ] },
        },
        {
          id: 'misuse', label: 'Misuse', body: 'Use the files as supplied. If a layout seems to need a different version, ask first.',
          show: { type: 'dodont', rows: [
            { topic: 'Shape', do: 'Scale the file evenly, above the minimum size.', dont: 'Stretch, rotate, outline or redraw the artwork.' },
            { topic: 'Color', do: 'Ink on Paper, Paper on Ink or on a Signal field.', dont: 'Recolor it: no Hot, no Violet, no gradients, no other grounds.' },
            { topic: 'Name', do: '“WillCall”, capital C, in the supplied wordmark.', dont: 'Retype the name in a font — the wordmark is drawn, not set.' },
            { topic: 'Lockup', do: 'Use the supplied lockup file, unchanged.', dont: 'Rebuild the lockup by eye from the ticket and wordmark.' },
          ] },
        },
      ],
    },
    {
      file: 'color.html', nav: 'Color', title: 'Color',
      sections: [
        {
          id: 'palette', label: 'Palette', body: 'Four brand colors and one rule: Signal is the primary brand field, Paper the light surface, Ink the text and foreground detail, Hot the urgency. Do not introduce additional brand colors without a clear functional role. The supporting tokens come from the live site’s CSS. Click a tile to copy its value.',
          show: { type: 'palette',
            items: [
              { c: 'Signal', role: 'The primary field and primary action', size: 'big' },
              { c: 'Paper', role: 'The light surface — the default page' },
              { c: 'Ink', role: 'Text and foreground detail' },
              { c: 'Hot', role: 'Urgency and warning feedback' },
              { c: 'Hero', role: 'Dark hero panels behind event artwork' },
            ],
            quiet: [{ c: 'Violet', role: 'Soft accent' }, { c: 'Panel', role: 'Raised surfaces' }, { c: 'Line', role: 'Hairlines' }, { c: 'Muted', role: 'Secondary text' }, { c: 'Faint', role: 'Disabled only' }, { c: 'Warning text', role: 'Urgent copy' }, { c: 'White', role: 'On Signal' }] },
        },
        {
          id: 'proportion', label: 'Proportion', body: 'This guide’s own target, not a measured one: Paper carries half the page, Signal about a fifth, Ink another fifth, and Hero and Hot together stay under a tenth.',
          show: { type: 'proportion', items: [['Paper', 50], ['Signal', 22], ['Ink', 20], ['Hero', 5], ['Hot', 3]] },
        },
        {
          id: 'combinations', label: 'Combinations', body: 'Contrast decides the pair, not taste. Ink sits on Hot and Violet; White sits on Signal; nobody else crosses. Muted on Paper lands exactly on the AA line — keep it for 14 px and up.',
          show: { type: 'combos', pairs: [
            ['Paper', 'Ink'], ['Panel', 'Ink'], ['Hero', 'Paper'],
            ['Signal', 'White'], ['Paper', 'Signal'],
            ['Hot', 'Ink'], ['Violet', 'Ink'],
            ['Paper', 'Warning text'],
          ] },
        },
        {
          id: 'misuse', label: 'Misuse', body: 'Pairs that fail text contrast or put a fill in a text job. Hot, Violet and Faint are fills and decoration, never text on Paper.',
          show: { type: 'misuse', pairs: [
            ['Paper', 'Hot', 'urgency stays a fill'],
            ['Paper', 'Violet', 'a fill, never text'],
            ['Paper', 'Faint', 'decoration and disabled glyphs only'],
            ['Paper', 'Muted', 'at the line — not for small text'],
            ['Panel', 'Muted', 'body text needs Ink on Panel'],
          ] },
        },
        {
          id: 'light-and-dark', label: 'Light and dark', body: 'The product is Paper with a dark mode for night. Dark is not a brand surface — it is the site’s night tokens: Paper becomes a near-black field, Panel a dark raise, hairlines and muted text re-tuned. Switch this guide’s theme from the rail to see it.',
          inbody: { type: 'table', head: ['Role', 'Light (the product)', 'Dark (night mode)'], rows: [
            ['Page', 'Paper', 'Near-black field'],
            ['Raised', 'Panel', 'Dark raise'],
            ['Text', 'Ink', 'Paper'],
            ['Secondary', 'Muted', 'Re-tuned muted'],
            ['Signal', '#3F4DFF', 'Signal text lightens for contrast'],
            ['Hero', '#050505', '#050505'],
          ] },
        },
      ],
    },
    {
      file: 'typography.html', nav: 'Typography', title: 'Typography',
      sections: [
        {
          id: 'typefaces', label: 'Typefaces', body: 'Two faces, two jobs. Tobias is expression: display, H1 and H2 — hero headlines and section titles. SifUI is functionality: H3 and H4, body, controls, navigation, checkout, dashboard, prices and metadata — the site ships it as “SifUI” in four weights. Tobias is named in the deck and the snapshot but the live site sets its headlines in SifUI and the repo has no Tobias file, so it is documented as the intended expression face, not shipped. No third typeface.',
          show: [
            { type: 'specimen', family: SIF, name: 'SifUI', role: 'Functionality — H3 down, controls, checkout, metadata; headlines as shipped', meta: [['Classification', 'Geometric grotesque'], ['License', 'Proprietary'], ['Used for', 'H3, H4, body, controls, navigation, checkout, dashboard, prices, metadata']], weights: [['Regular', 400], ['Medium', 500], ['Demi-Bold', 600], ['Bold', 700]] },
            { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;min-height:200px;flex-direction:column;justify-content:center;align-items:flex-start;padding:36px">
              <div style="font:600 11px/1.3 ${SIF};letter-spacing:.08em;text-transform:uppercase;color:#575650">Documented, not shipped</div>
              <div style="font:500 34px/1.1 Georgia, serif;letter-spacing:-.01em;color:#151515;margin-top:10px">Tobias</div>
              <div style="font:400 14px/1.55 ${SIF};color:#575650;margin-top:8px;max-width:34em">Expression — display, H1 and H2, hero headlines and section titles. Named in the deck and snapshot; the live site sets them in SifUI and the repo has no Tobias file. Shown here in a stand-in serif.</div>
              <span class="g-tile-tag" style="color:#575650">Tobias — expression, intended</span></div>` },
          ],
        },
        {
          id: 'try-it', label: 'Try it', body: 'Type a headline, then a line of product copy. Click the line to edit it.',
          show: { type: 'tester', text: 'Event tickets and organizer tools', size: 80, fonts: [
            { label: 'SifUI', family: SIF, weight: 500, min: 400, max: 700 },
          ] },
        },
        {
          id: 'hierarchy', label: 'Hierarchy', body: 'The snapshot’s scale, top to bottom — Display, H1 and H2 are Tobias, shown in SifUI until Tobias is added. Tracking from the product: display −0.005em, body 0.01em, small uppercase labels 0.08em.',
          show: { type: 'hierarchy', items: [
            { role: 'Display', face: 'Tobias → SifUI', family: SIF, weight: 400, weightName: 'Regular', size: 96, lh: 0.95, track: '-0.005em', sample: 'Tonight in your city' },
            { role: 'Heading 1', face: 'Tobias → SifUI', family: SIF, weight: 400, weightName: 'Regular', size: 64, lh: 1.0, track: '-0.005em', sample: 'Tonight in your city' },
            { role: 'Heading 2', face: 'Tobias → SifUI', family: SIF, weight: 400, weightName: 'Regular', size: 42, lh: 1.05, track: '-0.005em', sample: 'Doors open at seven' },
            { role: 'Heading 3', face: 'SifUI', family: SIF, weight: 600, weightName: 'Demi-Bold', size: 26, lh: 1.2, track: '0', sample: 'Featured this week' },
            { role: 'Heading 4', face: 'SifUI', family: SIF, weight: 600, weightName: 'Demi-Bold', size: 19, lh: 1.3, track: '0', sample: 'General admission' },
            { role: 'Body', face: 'SifUI', family: SIF, weight: 400, weightName: 'Regular', size: 16, lh: 1.5, track: '0.01em', sample: 'Your tickets live in your wallet, ready at the door.' },
            { role: 'Small', face: 'SifUI', family: SIF, weight: 400, weightName: 'Regular', size: 14, lh: 1.45, track: '0', sample: 'Transfer or resale in one tap' },
            { role: 'Controls', face: 'SifUI', family: SIF, weight: 500, weightName: 'Medium', size: 14, lh: 1.25, track: '0', sample: 'Add to wallet' },
            { role: 'Metadata', face: 'SifUI', family: SIF, weight: 500, weightName: 'Medium', size: 12, lh: 1.4, track: '0.08em', sample: 'ORDER WC-2049 · 8:00 PM' },
          ] },
        },
        {
          id: 'rules', label: 'Rules', body: 'Three calls the deck makes, and keeps making.',
          inbody: { type: 'numbered', items: [
            { t: 'No third typeface', d: 'SifUI for the product, Tobias for editorial headlines. Nothing else, ever.' },
            { t: 'Flush left', d: 'Do not center align except as a deliberate exception — a poster, a poster-sized stat.' },
            { t: 'No shadow piling', d: 'Do not pile on shadows. Panels are square and ruled, not boxed.' },
          ] },
        },
      ],
    },
    {
      file: 'motion.html', nav: 'Motion', title: 'Motion',
      sections: [
        { id: 'overview', label: 'Overview', body: 'WillCall moves like a good counter queue: quick to acknowledge, unhurried to finish. Interaction answers in under a third of a second; bigger moves take their time.' },
        {
          id: 'curve', label: 'Curve', body: 'One curve for everything — a soft, confident ease-out. Use it in place of any default easing.',
          show: { type: 'curve', bezier: [0.2, 0.8, 0.2, 1], note: 'cubic-bezier(0.2, 0.8, 0.2, 1) — the product’s own easing.' },
        },
        {
          id: 'timings', label: 'Timings', body: 'Three guide timings plus the product’s named durations. Click a lane to play it again.',
          show: { type: 'lanes', items: [
            { ms: 160, use: 'Fast — micro acknowledgements' },
            { ms: 200, use: 'Interactive states' },
            { ms: 180, use: 'Fields' },
            { ms: 360, use: 'Base transitions' },
            { ms: 500, use: 'Lists' },
            { ms: 760, use: 'Slow — the biggest moves' },
            { ms: 900, use: 'Async work' },
          ] },
        },
        { id: 'reduced-motion', label: 'Reduced motion', body: 'Under prefers-reduced-motion every duration is 0 — states still change, they just stop traveling.' },
        {
          id: 'do-and-dont', label: 'Do and don’t', body: 'A few calls that come up on every build.',
          show: { type: 'dodont', rows: [
            { topic: 'Purpose', do: 'Move a thing to show what happened: a hover answers, a list settles.', dont: 'Animate to decorate. If it explains nothing, cut it.' },
            { topic: 'Timing', do: 'Interactive states at 200 ms, fields at 180 ms, async work allowed 900 ms.', dont: 'Make anyone wait for an animation before they can buy.' },
            { topic: 'Comfort', do: 'Reduced motion means zero duration, full state.', dont: 'Slide, bounce or parallax the checkout.' },
          ] },
        },
      ],
    },
    {
      file: 'interface.html', nav: 'Interface', title: 'Interface',
      sections: [
        {
          id: 'principles', label: 'Principles', body: 'Square and ruled, not boxed. Paper and Ink with one Signal action per view.',
          inbody: { type: 'numbered', items: [
            { t: 'Pills for actions', d: 'Buttons are pills at 999 px radius; ghost buttons are square, underlined text with an arrow; icon buttons are round.' },
            { t: 'Ruled panels', d: 'Panels are square and ruled, not boxed — radii go to controls: fields 9 px, dialogs 18 px, toasts 12 px, segmented controls 11 px with 7 px options.' },
            { t: 'Event art only', d: 'Event artwork is the only imagery. The interface stays Paper and Ink.' },
            { t: 'One signal action', d: 'Signal blue marks the primary action; Hot marks urgency. One per view.' },
          ] },
        },
        {
          id: 'buttons', label: 'Buttons', body: 'The primary is a Signal pill with White text and a trailing arrow cap; secondary is a Panel pill; ghost is square, underlined text with an arrow; icon buttons are round.',
          show: { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;gap:16px;flex-wrap:wrap;min-height:220px;padding-top:56px">
            <span style="display:inline-flex;align-items:center;min-height:44px;border-radius:999px;background:#3F4DFF;color:#fff;font:500 14px/1 ${SIF};padding-left:22px;overflow:hidden">View event <span style="margin-left:10px;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;background:rgba(21,21,21,.18);border-radius:50%">↗</span></span>
            <span style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 24px;border-radius:999px;background:#E3E1D9;color:#151515;font:500 14px/1 ${SIF}">My tickets</span>
            <span style="display:inline-flex;align-items:center;gap:6px;min-height:44px;background:none;color:#151515;font:500 14px/1 ${SIF};text-decoration:underline;text-underline-offset:4px">Explore events →</span>
            <span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#E3E1D9;color:#151515;font:500 16px/1 ${SIF}">＋</span>
            <span class="g-tile-tag" style="color:#575650">Primary · secondary · ghost · icon</span></div>` },
        },
        {
          id: 'controls', label: 'Controls', body: 'The segmented control: an 11 px track radius around 7 px options.',
          show: { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;min-height:200px;padding-top:56px">
            <div style="display:inline-flex;align-items:center;gap:2px;background:#E3E1D9;border-radius:11px;padding:3px">
              <span style="padding:8px 16px;border-radius:7px;background:#151515;color:#EFEEE9;font:500 13.5px/1 ${SIF}">All cities</span>
              <span style="padding:8px 16px;border-radius:7px;color:#575650;font:500 13.5px/1 ${SIF}">Los Angeles</span>
              <span style="padding:8px 16px;border-radius:7px;color:#575650;font:500 13.5px/1 ${SIF}">Brooklyn</span></div>
            <span class="g-tile-tag" style="color:#575650">Segmented — 11 px track, 7 px options</span></div>` },
        },
        {
          id: 'the-calendar', label: 'The calendar', body: 'Events list in ruled rows: Date, Event, Venue, City, Tickets.',
          show: { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;min-height:240px;padding-top:56px;align-items:stretch">
            <div style="border-top:1px solid #C9C7BE">
              <div style="display:grid;grid-template-columns:90px 1fr 1fr 110px 80px;gap:16px;padding:14px 4px;border-bottom:1px solid #C9C7BE;font:600 11px/1 ${SIF};letter-spacing:.08em;text-transform:uppercase;color:#575650"><span>Date</span><span>Event</span><span>Venue</span><span>City</span><span>Tickets</span></div>
              <div style="display:grid;grid-template-columns:90px 1fr 1fr 110px 80px;gap:16px;padding:16px 4px;border-bottom:1px solid #C9C7BE;font:400 14.5px/1.4 ${SIF};color:#151515;align-items:center"><span style="font-family:${MONO};font-size:13px">JAN 16</span><span style="font-weight:600">After Hours</span><span>The Annex</span><span>Los Angeles</span><span style="font-family:${MONO};font-size:13px">412</span></div>
              <div style="display:grid;grid-template-columns:90px 1fr 1fr 110px 80px;gap:16px;padding:16px 4px;border-bottom:1px solid #C9C7BE;font:400 14.5px/1.4 ${SIF};color:#151515;align-items:center"><span style="font-family:${MONO};font-size:13px">JAN 23</span><span style="font-weight:600">Soft Focus</span><span>Meridian Hall</span><span>Brooklyn</span><span style="font-family:${MONO};font-size:13px">96</span></div></div>
            <span class="g-tile-tag" style="color:#575650">Ruled rows, no boxes</span></div>` },
        },
        {
          id: 'the-card', label: 'The event card', body: 'Poster, kicker city, name, venue, one action. Event artwork is the only imagery.',
          show: { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;min-height:420px;padding-top:56px;justify-content:center">
            <div style="width:min(100%,300px);border:1px solid #C9C7BE">
              <img src="/posters/after-hours.webp" alt="" style="display:block;width:100%;height:auto">
              <div style="padding:16px 18px 18px">
                <div style="font:600 11px/1 ${SIF};letter-spacing:.08em;text-transform:uppercase;color:#575650">Los Angeles · The Annex</div>
                <div style="font:500 22px/1.15 ${SIF};letter-spacing:-.005em;color:#151515;margin-top:8px">After Hours</div>
                <div style="display:inline-flex;align-items:center;min-height:40px;margin-top:14px;padding:0 18px;border-radius:999px;background:#3F4DFF;color:#fff;font:500 13.5px/1 ${SIF}">View event ↗</div></div></div>
            <span class="g-tile-tag" style="color:#575650">The event card</span></div>` },
        },
        {
          id: 'navigation', label: 'Navigation', body: 'A ruled bar on Paper: ticket logo, the word “WillCall”, links in SifUI, one Signal action.',
          show: { type: 'html', html: `<div class="g-tile" style="background:#EFEEE9;min-height:200px;padding-top:56px;align-items:stretch">
            <div style="display:flex;align-items:center;gap:14px;border-bottom:1px solid #C9C7BE;padding:12px 4px">
              <img src="/brand/willcall-logo-ticket-ink.svg" alt="" style="width:34px;height:auto">
              <span style="font:600 17px/1 ${SIF};letter-spacing:-.01em;color:#151515">WillCall</span>
              <span style="margin-left:auto;display:flex;gap:20px;align-items:center;font:400 14px/1 ${SIF};color:#575650"><span style="color:#151515">Explore events</span><span>My tickets</span><span>For organizers</span><span style="display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:999px;background:#3F4DFF;color:#fff;font-weight:500">Sign in</span></span></div>
            <span class="g-tile-tag" style="color:#575650">Ruled nav bar, not boxed</span></div>` },
        },
      ],
    },
    {
      file: 'language.html', nav: 'Language', title: 'Language',
      sections: [
        { id: 'voice', label: 'Voice', body: 'Clear, direct, capable, warm. Plain words; say what happens; say the useful thing first. Precise about formats, limits, progress and errors. Friendly without becoming cute; respect the task.' },
        {
          id: 'in-practice', label: 'In practice', body: 'The lines the product already uses, and the rule each one keeps.',
          show: { type: 'quotes', items: [
            { q: 'Organize an event. Publish an event, manage ticket allocations and check in attendees.', rule: 'Say what happens', note: 'Verb first, then the three real jobs. No abstractions.' },
            { q: 'Explore events.', rule: 'Short and sure', note: 'A label names the destination and stops.' },
            { q: 'Door check-in.', rule: 'Name the artifact', note: 'The thing at the door is a check-in, not a “flow”.' },
            { q: 'Fictional events, Neon-backed bookings. No payment taken.', rule: 'Precise about limits', note: 'A demo notice that says exactly what is and is not real.' },
          ] },
        },
        {
          id: 'labels', label: 'Live labels', body: 'Navigation and actions, verbatim: “Explore events”, “My tickets”, “For organizers”, “Organizer workspace”, “Door check-in”, “View event”, “Sign in”.',
        },
        {
          id: 'do-and-dont', label: 'Do and don’t', body: 'The calls that come up on every page, email and error.',
          show: { type: 'dodont', rows: [
            { topic: 'Buttons', do: 'View event. My tickets. Sign in.', dont: 'Learn more, Submit, Click here — labels that say nothing.' },
            { topic: 'Organizers', do: 'For organizers. Organizer workspace.', dont: 'Partners, vendors, admins — names they did not choose.' },
            { topic: 'Errors', do: 'Precise about what failed and what happens next.', dont: 'Oops, something went wrong, try again later.' },
            { topic: 'Tone', do: 'Friendly without becoming cute; respect the task.', dont: 'Hype, filler, exclamation marks, countdown theatrics.' },
          ] },
        },
      ],
    },
    {
      file: 'resources.html', nav: 'Resources', title: 'Resources',
      sections: [
        {
          id: 'files', label: 'Files', body: 'Everything in this guide, ready to use. The logos are real vectors — Ink and Paper colorways plus currentColor masters. The older PNG/WebP set still in this folder is not the current branding; do not use it.',
          show: { type: 'downloads', items: [
            { name: 'Lockup, currentColor', desc: 'SVG · inherits text color', href: '/brand/willcall-logo-lockup.svg' },
            { name: 'Lockup, Ink', desc: 'SVG · for Paper grounds', href: '/brand/willcall-logo-lockup-ink.svg' },
            { name: 'Lockup, Paper', desc: 'SVG · for Ink and Signal grounds', href: '/brand/willcall-logo-lockup-paper.svg' },
            { name: 'Ticket logo, currentColor', desc: 'SVG · inherits text color', href: '/brand/willcall-logo-ticket.svg' },
            { name: 'Ticket logo, Ink', desc: 'SVG · for Paper grounds', href: '/brand/willcall-logo-ticket-ink.svg' },
            { name: 'Ticket logo, Paper', desc: 'SVG · for Ink and Signal grounds', href: '/brand/willcall-logo-ticket-paper.svg' },
            { name: 'Wordmark, currentColor', desc: 'SVG · inherits text color', href: '/brand/willcall-logo-wordmark.svg' },
            { name: 'Wordmark, Ink', desc: 'SVG · for Paper grounds', href: '/brand/willcall-logo-wordmark-ink.svg' },
            { name: 'Wordmark, Paper', desc: 'SVG · for Ink and Signal grounds', href: '/brand/willcall-logo-wordmark-paper.svg' },
            { name: 'App icon', desc: 'SVG · ticket in a rounded Ink tile', href: '/brand/willcall-app-icon.svg' },
            { name: 'SifUI Regular', desc: 'WOFF2 · weight 400', href: '/sifui/assets/SifUI-Regular.woff2' },
            { name: 'SifUI Medium', desc: 'WOFF2 · weight 500', href: '/sifui/assets/SifUI-Medium.woff2' },
            { name: 'SifUI Demi-Bold', desc: 'WOFF2 · weight 600', href: '/sifui/assets/SifUI-Semibold.woff2' },
            { name: 'SifUI Bold', desc: 'WOFF2 · weight 700', href: '/sifui/assets/SifUI-Bold.woff2' },
            { name: 'Palette', desc: 'CSS tokens for the twelve colors', href: '/brand/palette.css' },
            { name: 'Palette data', desc: 'JSON tokens for the twelve colors', href: '/brand/palette.json' },
            { name: 'Brand file for AI', desc: 'Markdown · every rule in this guide', href: '/brand/brand.md' },
          ] },
        },
        { id: 'note', label: 'A note', body: 'The logos are vectors — scale freely inside the rules. If something you are making seems to need a different version, ask the team first.' },
      ],
    },
  ],
};
