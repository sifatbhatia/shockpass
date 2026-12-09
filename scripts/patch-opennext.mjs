// Next 16.4 loads .next/server/preview-props.json at startup. @opennextjs/cloudflare 1.20.9 only
// inlines *-manifest, required-server-files and prefetch-hints, so the worker throws
// "Unexpected loadManifest(preview-props.json)". Include it in the inlined set. Idempotent.
import { readFileSync, writeFileSync } from 'node:fs'
const f = 'node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/load-manifest.js'
const s = readFileSync(f, 'utf8')
const from = '{*-manifest,required-server-files,prefetch-hints}.json'
const to = '{*-manifest,required-server-files,prefetch-hints,preview-props}.json'
if (s.includes(to)) console.log('opennext patch: already applied')
else if (s.includes(from)) { writeFileSync(f, s.replace(from, to)); console.log('opennext patch: applied') }
else throw new Error('opennext patch: pattern not found; check the installed @opennextjs/cloudflare version')
