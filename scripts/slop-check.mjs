#!/usr/bin/env node
// slop-check: flags common AI-generated frontend tells in UI copy and CSS.
// Usage: node slop-check.mjs [projectRoot] [--json out.json] [--all]
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const root = path.resolve(args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--json') || '.')
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const showAll = args.includes('--all')

const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { if (!['generated', 'node_modules', '.next'].includes(e.name)) walk(p, out) } else out.push(p)
  }
  return out
}
const rel = p => path.relative(root, p).replace(/\\/g, '/')
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length

const files = walk(path.join(root, 'src'))
const uiFiles = files.filter(f => /\.(tsx)$/.test(f) || /src\/lib\/(copy|demo-events|seo|brand)\.ts$/.test(rel(f)))
const cssFiles = files.filter(f => /\.css$/.test(f))
const findings = []
const add = (rule, severity, file, line, text) => findings.push({ rule, severity, file: rel(file), line, text: String(text).replace(/\s+/g, ' ').trim().slice(0, 140) })

// ---------- UI strings ----------
const stripComments = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[\s;{}])\/\/.*$/gm, (m, a) => a + ' '.repeat(m.length - a.length))
const ATTR_SKIP = /(className|class|href|src|id|key|type|role|name|htmlFor|style|rel|target|method|autoComplete|inputMode|loading|variant|size|tone|as|mode|d|viewBox|fill|stroke|width|height|data-[\w-]+|value|min|max|step|pattern|fetchPriority|sizes|srcSet|crossOrigin|tabIndex|from|import)\s*=?\s*$/
const strings = [] // {file,line,text,kind}
for (const f of uiFiles) {
  const raw = fs.readFileSync(f, 'utf8'), src = stripComments(raw)
  // JSX text
  for (const m of src.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) {
    const t = m[1].replace(/\s+/g, ' ').trim(); if (t.length > 1 && /[A-Za-z]{2}/.test(t) && !/^[=;)(\]]/.test(t)) strings.push({ file: f, line: lineOf(src, m.index), text: t, kind: 'jsx' })
  }
  // string literals
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const t = m[2]; if (t.length < 3 || !/[A-Za-z]{3}/.test(t)) continue
    const before = src.slice(Math.max(0, m.index - 40), m.index)
    if (ATTR_SKIP.test(before) || /import\s[^;]*$/.test(before) || /(^|[\s(,])(?:from|require\()\s*$/.test(before)) continue
    if (/^[\w./@#:-]+$/.test(t) && !/\s/.test(t)) continue // identifiers, paths, tokens
    if (/^[a-z]+(-[a-z0-9]+)+( [a-z0-9-]+)*$/.test(t) || /^(wc|sf)-/.test(t)) continue // class lists
    strings.push({ file: f, line: lineOf(src, m.index), text: t, kind: 'str' })
  }
}
const headings = []
for (const f of uiFiles.filter(f => f.endsWith('.tsx'))) {
  const src = stripComments(fs.readFileSync(f, 'utf8'))
  for (const m of src.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const t = m[2].replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, '{x}').replace(/\s+/g, ' ').trim()
    if (t) headings.push({ file: f, line: lineOf(src, m.index), text: t, level: +m[1] })
  }
}
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'to', 'for', 'at', 'by', 'with', 'is', 'it', 'as', 'no', 'vs'])
const words = t => t.replace(/[^A-Za-z' -]/g, ' ').split(/\s+/).filter(Boolean)

// 1 punctuation & microcopy
for (const h of headings) {
  if (/[.]$/.test(h.text) && !/\.\.\.$/.test(h.text)) add('heading-period', 'high', h.file, h.line, h.text)
  if (/:\s/.test(h.text) && h.level >= 2) add('heading-colon', 'med', h.file, h.line, h.text)
  if (/ & |&amp;/.test(h.text)) add('ampersand', 'med', h.file, h.line, h.text)
  const w = words(h.text); if (w.length >= 3 && w.filter(x => !SMALL.has(x.toLowerCase())).every(x => /^[A-Z]/.test(x)) && !isPlaceName(h.text)) add('title-case', 'med', h.file, h.line, h.text)
  if (/^[^.!?]{2,40}\.\s+[A-Z][^.!?]{2,40}\.$/.test(h.text)) add('two-fragment-hero', 'high', h.file, h.line, h.text)
}
// place names ('Neighbourhood, City' / 'City, ST') and proper nouns containing the brand are not title-case slop
const isPlaceName = t => {
  if (t.includes('WillCall')) return true
  const parts = t.split(',').map(x => x.trim())
  if (parts.length < 2 || parts.length > 3) return false
  return parts.every((p, i) => {
    if (i === parts.length - 1 && /^[A-Z]{2}$/.test(p)) return true
    return p.split(/\s+/).every(x => /^[A-Z][a-z'’-]+$/.test(x))
  })
}
for (const s of strings) {
  const t = s.text, w = words(t)
  if (/^[A-Z][^.]{0,28}\.$/.test(t) && w.length <= 4 && w.length >= 1 && s.kind === 'jsx') add('fragment-period', 'low', s.file, s.line, t)
  if (/ & | &amp; /.test(t) && !/https?:|\?[a-z]+=/.test(t)) add('ampersand', 'med', s.file, s.line, t)
  if (w.length >= 3 && w.length <= 8 && w.filter(x => !SMALL.has(x.toLowerCase())).every(x => /^[A-Z]/.test(x)) && !/^[A-Z0-9 ]+$/.test(t) && !/[.!?]$/.test(t) && !isPlaceName(t)) add('title-case', 'low', s.file, s.line, t)
  if (/\b(not (just )?(another|a|an|only)\b[^.]{2,50}[.,;—-]\s*(just|but|a|an)\b|\bno [A-Za-z ]{2,24}\.\s+no [A-Za-z ]{2,24}\.\s+just\b)/i.test(t)) add('not-x-just-y', 'high', s.file, s.line, t)
  if (/^[A-Z][^,.]{2,22}, [^,.]{2,22},? (and|&) [^,.]{2,22}\.?$/.test(t) && t.length < 70) add('tricolon', 'low', s.file, s.line, t)
  if (/\b(elevate|supercharge|streamline[sd]?|unlock(s|ed|ing)?|seamless(ly)?|empower(s|ed)?|leverage[sd]?|revolutioni[sz]\w*|game-?chang\w+|next-gen\w*|cutting-edge|robust|effortless(ly)?|reimagin\w+|turbocharge\w*|frictionless|delight(ful)?)\b/i.test(t)) add('buzzword', 'high', s.file, s.line, t)
  if (/\b(Acme( Corp| Inc)?|Sarah Jenkins|Alex Rivera|John Doe|Jane (Doe|Smith)|Lorem ipsum|Jordan Lee|Sam Taylor)\b/.test(t)) add('placeholder-name', 'high', s.file, s.line, t)
  if (/[·•]/.test(t) && t.length < 120) add('middle-dot', 'low', s.file, s.line, t)
  if (/(->|=>|→|←|↗|↘|›|»)/.test(t) && s.kind === 'jsx') add('text-arrow', 'med', s.file, s.line, t)
  if (/\p{Extended_Pictographic}/u.test(t)) add('emoji', 'high', s.file, s.line, t)
  if (/\b(chat ?bot|ask ai|ai assistant|copilot|ask our ai)\b/i.test(t)) add('ai-widget', 'high', s.file, s.line, t)
}
for (const f of uiFiles) {
  const src = stripComments(fs.readFileSync(f, 'utf8'))
  for (const m of src.matchAll(/\b(Sparkles?|Wand2?|WandSparkles)\b[^;\n]*lucide|lucide-react[^;\n]*\b(Sparkles?|Wand2?)\b/g)) add('sparkle', 'high', f, lineOf(src, m.index), m[0])
  for (const m of src.matchAll(/<(Sparkles?|Wand2?|WandSparkles)\b/g)) add('sparkle', 'high', f, lineOf(src, m.index), m[0])
  for (const m of src.matchAll(/className=["'`][^"'`]*\b(eyebrow|kicker|overline|section-?label|wc-eyebrow)\b[^"'`]*["'`]/g)) add('eyebrow', 'med', f, lineOf(src, m.index), m[0].slice(0, 90))
  for (const m of src.matchAll(/<(SectionLabel|Eyebrow|Kicker)\b/g)) add('eyebrow', 'med', f, lineOf(src, m.index), m[0])
  for (const m of src.matchAll(/className=["'`][^"'`]*\b(live-?dot|pulse|ping|status-?dot|blink)\b[^"'`]*["'`]/g)) add('pulse-dot', 'med', f, lineOf(src, m.index), m[0].slice(0, 90))
}

// 2 CSS
const rules = []
for (const f of cssFiles) {
  const css = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
  for (const m of css.matchAll(/([^{}@][^{}]*)\{([^{}]*)\}/g)) rules.push({ file: f, line: lineOf(css, m.index), sel: m[1].trim().replace(/\s+/g, ' ').slice(0, 80), decl: m[2] })
}
const hueOf = hex => { const n = parseInt(hex.slice(1).padEnd(6, '0').slice(0, 6), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return -1; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h }
const radii = new Map(), borders = []
for (const r of rules) {
  const d = r.decl
  if (/text-transform:\s*uppercase/.test(d) && /letter-spacing:\s*(0?\.(0[6-9]|[1-9])\d*|[1-9]\d*(\.\d+)?)(em|px)/.test(d)) add('eyebrow-css', 'med', r.file, r.line, r.sel + ' {uppercase + tracking}')
  if (/font-family:[^;]*(mono|ui-monospace|menlo|courier|consolas)/i.test(d)) add('mono-decor', 'low', r.file, r.line, r.sel)
  if (/font-family:\s*['"]?(Inter|Roboto)\b/i.test(d)) add('default-font', 'med', r.file, r.line, r.sel)
  if (/font-style:\s*italic/.test(d) && /serif/i.test(d)) add('italic-serif', 'low', r.file, r.line, r.sel)
  for (const g of d.matchAll(/(linear|radial|conic)-gradient\(([^;]*)\)/g)) {
    const hexes = [...g[2].matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(x => hueOf('#' + x[1].toLowerCase()))
    if (hexes.some(h => h >= 235 && h <= 295) && /linear-gradient/.test(g[0]) && hexes.length > 1) add('purple-gradient', 'high', r.file, r.line, r.sel + ' ' + g[0].slice(0, 60))
    if (/radial-gradient/.test(g[0]) && /(rgba|hsla)\([^)]*,\s*0?\.\d+\)|transparent/.test(g[0]) && /(::before|::after|glow|blur|halo|aura|spot)/i.test(r.sel + d)) add('glow', 'med', r.file, r.line, r.sel + ' radial-gradient glow')
  }
  if (/(indigo|violet|purple)\b/i.test(d.replace(/--[a-z0-9-]+\s*:/gi, ''))) add('purple-gradient', 'med', r.file, r.line, r.sel + ' (purple keyword)')
  if (/background-clip:\s*text|-webkit-background-clip:\s*text/.test(d)) add('gradient-text', 'high', r.file, r.line, r.sel)
  if (/box-shadow:[^;]*\b(\d{2,3})px\s+(rgba|hsla)\((?!0,\s*0,\s*0)/.test(d) || /filter:\s*blur\(/.test(d)) add('glow', 'med', r.file, r.line, r.sel + ' colored shadow/blur')
  if (/backdrop-filter/.test(d)) add('glass', 'med', r.file, r.line, r.sel + ' backdrop-filter')
  for (const m of d.matchAll(/border-radius:\s*([\d.]+)(px|rem)/g)) { const v = Math.round(parseFloat(m[1]) * (m[2] === 'rem' ? 16 : 1)); radii.set(v, (radii.get(v) || 0) + 1); if (v >= 20 && v < 999) add('over-rounded', 'low', r.file, r.line, r.sel + ' radius ' + v) }
  if (/animation:[^;]*(pulse|ping|blink)/i.test(d)) add('pulse-dot', 'med', r.file, r.line, r.sel + ' pulse animation')
  if (/grid-template-columns:\s*(repeat\(\s*3\s*,|[^;]*\b1fr\s+1fr\s+1fr\b)/.test(d)) add('three-col-grid', 'low', r.file, r.line, r.sel)
  if (/!important/.test(d)) add('important', 'low', r.file, r.line, r.sel)
  for (const m of d.matchAll(/border(-top|-bottom|-left|-right)?:\s*[^;]*\b1px\b[^;]*/g)) borders.push({ r, m: m[0] })
  if (/(^|[^-])(border-top|border-bottom)\s*:\s*(1px|var)/.test(d) || /\bborder-(top|bottom):\s*1px/.test(d)) add('hairline-rule', 'med', r.file, r.line, r.sel + ' ' + (d.match(/border-(top|bottom):[^;]*/) || [''])[0])
}
const bgs = css => (css.match(/#(faf9f6|f5f1e8|f4f0e8|faf7f2|f7f3ec)\b/gi) || []).length
for (const f of cssFiles) { const c = fs.readFileSync(f, 'utf8'); const n = bgs(c) + (c.match(/#(c15f3c|d97757|c2410c|b85c38)\b/gi) || []).length; if (n) add('oatmeal-terracotta', 'low', f, 1, n + ' oatmeal/terracotta literals') }
if (radii.size > 6) add('mismatched-radius', 'med', cssFiles[0] || root, 1, 'distinct border-radius values: ' + [...radii.keys()].sort((a, b) => a - b).join(', '))
const hair = borders.length
// footer wall
for (const f of uiFiles.filter(f => /footer/i.test(f))) { const src = fs.readFileSync(f, 'utf8'); const n = (src.match(/<Link\b|<a\b/g) || []).length; if (n >= 12) add('footer-link-wall', 'med', f, 1, n + ' links') }
// chip rows: arrays of >= 8 short strings
for (const f of uiFiles) { const src = fs.readFileSync(f, 'utf8'); for (const m of src.matchAll(/\[((?:\s*['"][^'"\n]{2,28}['"]\s*,){7,}\s*['"][^'"\n]{2,28}['"]\s*,?)\]/g)) add('chip-row', 'low', f, lineOf(src, m.index), m[1].slice(0, 80)) }

// ---------- report ----------
const seen = new Set(), uniq = findings.filter(x => { const k = x.rule + x.file + x.line + x.text; if (seen.has(k)) return false; seen.add(k); return true })
const byRule = new Map(); for (const f of uniq) { if (!byRule.has(f.rule)) byRule.set(f.rule, []); byRule.get(f.rule).push(f) }
const order = ['heading-period', 'fragment-period', 'two-fragment-hero', 'not-x-just-y', 'ampersand', 'heading-colon', 'title-case', 'tricolon', 'buzzword', 'placeholder-name', 'eyebrow', 'eyebrow-css', 'middle-dot', 'default-font', 'italic-serif', 'mono-decor', 'text-arrow', 'purple-gradient', 'gradient-text', 'oatmeal-terracotta', 'glow', 'glass', 'over-rounded', 'mismatched-radius', 'pulse-dot', 'sparkle', 'emoji', 'chip-row', 'three-col-grid', 'footer-link-wall', 'ai-widget', 'hairline-rule', 'important']
const lines = [`slop-check ${root}`, `scanned: ${uiFiles.length} UI files, ${cssFiles.length} CSS files, ${strings.length} strings, ${headings.length} headings, ${rules.length} CSS rules, ${hair} 1px border declarations`, '']
for (const r of order) { const v = byRule.get(r) || []; lines.push(`${String(v.length).padStart(4)}  ${r}`); if (v.length && (showAll || true)) for (const x of v.slice(0, showAll ? 999 : 4)) lines.push(`        ${x.file}:${x.line}  ${x.text}`) }
lines.push('', 'total findings: ' + uniq.length + ' | rules hit: ' + [...byRule.keys()].length + '/' + order.length)
console.log(lines.join('\n'))
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ root, counts: Object.fromEntries([...byRule].map(([k, v]) => [k, v.length])), findings: uniq }, null, 1))
process.exitCode = uniq.filter(x => x.severity === 'high').length ? 1 : 0
