#!/usr/bin/env node
/* Drift check: recompute hashes of vendored files vs the SD working tree.
   Exit 1 with the file list on drift; if the source is unreachable print 'skipped' and exit 0. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'sifui');
const versionFile = path.join(OUT, 'VERSION.json');
if (!fs.existsSync(versionFile)) { console.error('no VERSION.json — run yarn sifui:sync first'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
const SRC = process.env.SIFUI_SOURCE || meta.source;
if (!fs.existsSync(SRC)) { console.log('skipped'); process.exit(0); }

const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const drift = [];
for (const [rel, hash] of Object.entries(meta.files)) {
  const src = path.join(SRC, rel);
  const vendored = path.join(OUT, rel);
  if (!fs.existsSync(vendored)) { drift.push(rel + ' (missing vendored copy)'); continue; }
  if (!fs.existsSync(src)) { drift.push(rel + ' (missing in source)'); continue; }
  if (sha(src) !== hash) drift.push(rel + ' (source changed — run yarn sifui:sync)');
  if (sha(vendored) !== hash) drift.push(rel + ' (vendored file edited — never edit, run yarn sifui:sync)');
}
if (drift.length) {
  console.error('sifui drift:\n  ' + drift.join('\n  '));
  process.exit(1);
}
console.log('sifui:check ok');
