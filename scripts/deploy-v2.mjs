/* Deploy the redesign to willcallv2.siftion.com in preview mode (sample events,
   browser-local bookings, no database). The original willcall worker is untouched. */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'

const origin = 'https://willcallv2.siftion.com'
const env = { ...process.env, CI: '1', WILLCALL_MODE: 'preview', NEXT_PUBLIC_WILLCALL_MODE: 'preview', NEXT_PUBLIC_APP_URL: origin, NEXTAUTH_URL: origin }
delete env.DATABASE_URL
const run = (bin, args) => {
  const r = spawnSync(process.execPath, [bin, ...args], { stdio: 'inherit', env })
  if (r.status !== 0) throw new Error(`failed: ${args.join(' ')}`)
}
const pkg = JSON.parse(readFileSync('node_modules/@opennextjs/cloudflare/package.json', 'utf8'))
const openNext = resolve('node_modules/@opennextjs/cloudflare', pkg.bin['opennextjs-cloudflare'])
const wrangler = resolve('node_modules/wrangler/bin/wrangler.js')

run(resolve('scripts/patch-opennext.mjs'), [])
if (process.argv[2] !== 'deploy-built') run(openNext, ['build'])

// Never ship dotenv values: blank the OpenNext env fallback, then scan for local secrets.
const fallback = '.open-next/cloudflare/next-env.mjs'
writeFileSync(fallback, ['production', 'development', 'test'].map(m => `export const ${m} = {};`).join('\n') + '\n')
const local = {}
for (const f of ['.env', '.env.local']) {
  try { for (const line of readFileSync(f, 'utf8').split('\n')) { const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?/); if (m && m[2].length >= 12 && !m[1].startsWith('NEXT_PUBLIC_')) local[m[1]] = m[2] } } catch {}
}
const needles = Object.values(local).map(v => Buffer.from(v))
const scan = dir => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) scan(p); else { const c = readFileSync(p); for (const n of needles) if (c.includes(n)) throw new Error(`local secret found in ${p}`) } } }
// Scan what Wrangler actually uploads (the packaged worker and the public assets), like cloudflare-release.mjs.
const outdir = '.wrangler/release-v2'
run(wrangler, ['deploy', '--dry-run', '--config', 'wrangler.v2.jsonc', '--outdir', outdir])
scan(outdir)
scan('.open-next/assets')
console.log(`scanned the upload: no values from ${Object.keys(local).length} local secrets`)

run(wrangler, ['deploy', '--config', 'wrangler.v2.jsonc'])
const secret = randomBytes(32).toString('base64url')
const r = spawnSync(process.execPath, [wrangler, 'secret', 'put', 'NEXTAUTH_SECRET', '--config', 'wrangler.v2.jsonc'], { input: secret, env, encoding: 'utf8' })
console.log(r.status === 0 ? 'NEXTAUTH_SECRET set on willcall-v2' : 'secret put failed: ' + (r.stderr || '').slice(0, 200))
