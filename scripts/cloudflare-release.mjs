import nextEnv from '@next/env'
const { loadEnvConfig } = nextEnv
import { readFileSync, writeFileSync, unlinkSync, readdirSync, statSync, realpathSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { spawnSync } from 'node:child_process'

loadEnvConfig(process.cwd(), false, { info() {}, error() { throw new Error('Environment configuration could not be loaded') } })
const origin = 'https://willcall.siftion.com'
Object.assign(process.env, {
  NEXT_PUBLIC_APP_URL: origin, NEXTAUTH_URL: origin,
  WILLCALL_MODE: 'prototype', WILLCALL_DATABASE_KIND: 'showcase', NEXT_PUBLIC_WILLCALL_MODE: 'prototype',
})
const required = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'QR_ROTATION_SECRET']
for (const key of required) if (!process.env[key]) throw new Error(`Missing ${key}`)
if (new URL(process.env.DATABASE_URL).pathname !== '/willcall') throw new Error('Refusing to deploy outside the isolated showcase database')
const openNextPackage = JSON.parse(readFileSync('node_modules/@opennextjs/cloudflare/package.json', 'utf8'))
const openNextBin = resolve('node_modules/@opennextjs/cloudflare', openNextPackage.bin['opennextjs-cloudflare'])
const wranglerBin = resolve('node_modules/wrangler/bin/wrangler.js')
function run(bin, args) {
  const result = spawnSync(process.execPath, [bin, ...args], { stdio: 'inherit', env: { ...process.env, CI: '1' } })
  if (result.status !== 0) throw new Error(`Release command failed with exit ${result.status}`)
}
const scannedPaths = new Set()
function assertNoBundledSecrets(dir) {
  const canonical = realpathSync(dir)
  if (scannedPaths.has(canonical)) return
  scannedPaths.add(canonical)
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (statSync(path).isDirectory()) assertNoBundledSecrets(path)
    else {
      const content = readFileSync(path)
      if (required.some(key => content.includes(Buffer.from(process.env[key])))) throw new Error(`A private runtime value was embedded in build output: ${path}`)
    }
  }
}
const action = process.argv[2] || 'build'
if (!['build', 'deploy', 'deploy-built'].includes(action)) throw new Error('Use build, deploy, or deploy-built')
if (action !== 'deploy-built') run(openNextBin, ['build'])
// OpenNext copies dotenv files into a runtime fallback module. Runtime configuration
// is supplied exclusively by the Worker bindings, never by a bundled local file.
const envFallbackPath = '.open-next/cloudflare/next-env.mjs'
const envFallback = readFileSync(envFallbackPath, 'utf8').trim().split('\n')
const modes = envFallback.map(line => {
  const match = line.match(/^export const (production|development|test) = (\{.*\});$/)
  if (!match) throw new Error('Unexpected OpenNext env module format; refusing upload')
  JSON.parse(match[2])
  return match[1]
})
if (modes.length !== 3 || new Set(modes).size !== 3) throw new Error('Unexpected OpenNext env modes')
writeFileSync(envFallbackPath, modes.map(mode => `export const ${mode} = {};`).join('\n') + '\n')
// Scan Wrangler's actual packaged modules and public assets, not the traced
// dependency tree that OpenNext creates but never uploads as standalone files.
const secretsPath = resolve('.worker-secrets.release.json')
const bundlePath = resolve('.wrangler/release')
rmSync(bundlePath, { recursive: true, force: true })
writeFileSync(secretsPath, JSON.stringify(Object.fromEntries(required.map(key => [key, process.env[key]]))), { flag: 'wx', mode: 0o600 })
try {
  run(wranglerBin, ['deploy', '--dry-run', '--no-autoconfig', '--outdir', bundlePath, '--secrets-file', secretsPath])
  assertNoBundledSecrets(bundlePath)
  assertNoBundledSecrets('.open-next/assets')
  console.log('Packaged Worker and public assets contain no plaintext database, session, or QR signing secrets')
  if (action === 'deploy' || action === 'deploy-built') {
    run(wranglerBin, ['deploy', '--no-autoconfig', '--secrets-file', secretsPath])
  }
} finally { unlinkSync(secretsPath) }
