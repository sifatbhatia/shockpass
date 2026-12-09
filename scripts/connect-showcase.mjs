import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync, readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { Client } = require('pg')

// Only the explicitly approved new database is eligible for initialization.
const project = 'autumn-frost-71810034'
const branch = 'br-snowy-lake-apq1lztu'
const npmCli = 'C:/Users/sifat/AppData/Local/hermes/node/node_modules/npm/bin/npm-cli.js'
if (existsSync('.env.local')) throw new Error('Local configuration exists. Refusing to overwrite it.')
const result = spawnSync(process.execPath, [npmCli, 'exec', '--yes', '--package', 'neon@latest', '--', 'neon', 'connection-string', branch, '--project-id', project, '--database-name', 'willcall', '--role-name', 'neondb_owner', '--pooled', '--ssl', 'verify-full'], { encoding: 'utf8', timeout: 60000 })
if (result.status !== 0) throw new Error('Authorized Neon connection retrieval failed; no credentials printed.')
const connectionString = result.stdout.trim()
const url = new URL(connectionString)
if (url.pathname !== '/willcall' || !url.hostname.endsWith('.neon.tech')) throw new Error('Unexpected database or provider; initialization refused.')
const db = new Client({ connectionString, connectionTimeoutMillis: 15000 })
try {
  await db.connect()
  const identity = await db.query('SELECT current_database() AS database')
  if (identity.rows[0].database !== 'willcall') throw new Error('Database identity mismatch')
  const tables = await db.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'")
  if (tables.rowCount !== 0) throw new Error('Database is not empty; automatic initialization refused.')
  const sql = readFileSync('prisma/showcase-bootstrap.sql', 'utf8')
  if (/^\s*(DROP|TRUNCATE|DELETE)\b/im.test(sql)) throw new Error('Bootstrap contains destructive SQL; refusing to execute.')
  await db.query('BEGIN')
  try { await db.query(sql); await db.query('COMMIT') } catch (error) { await db.query('ROLLBACK'); throw error }
  const actual = await db.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY table_name")
  for (const name of ['User','Event','TicketTier','Order','Ticket','ScanLog']) if (!actual.rows.some(t => t.table_name === name)) throw new Error('Required table missing after bootstrap')
  const config = {
    DATABASE_URL: connectionString,
    WILLCALL_MODE: 'prototype',
    WILLCALL_DATABASE_KIND: 'showcase',
    NEXT_PUBLIC_WILLCALL_MODE: 'prototype',
    NEXTAUTH_SECRET: randomBytes(32).toString('hex'),
    QR_ROTATION_SECRET: randomBytes(32).toString('hex'),
    NEXTAUTH_URL: 'http://localhost:3002',
    NEXT_PUBLIC_APP_URL: 'http://localhost:3002',
  }
  writeFileSync('.env.local', Object.entries(config).map(([k,v]) => `${k}=${JSON.stringify(v)}`).join('\n')+'\n', { flag: 'wx' })
  console.log(JSON.stringify({ project, branch, database: 'willcall', connectionVerified: true, initializedTables: actual.rows.map(t=>t.table_name), localConfigurationCreated: true, existingNeondbModified: false }))
} catch (error) {
  console.error(JSON.stringify({ initializationFailed: true, name: error.name, code: error.code || null }))
  process.exitCode = 1
} finally { await db.end() }
