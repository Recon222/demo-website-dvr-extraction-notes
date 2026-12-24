// One command that re-records everything: builds the site, serves it, records the scripted job
// and cuts the clips and posters into public/showcase/screens.
//
//   pnpm showcase:capture                 full run (about 15 minutes)
//   pnpm showcase:capture --skip-build    reuse the existing .next build
//   pnpm showcase:capture --edit-only     re-cut from the masters already in .capture/
//   pnpm showcase:capture --draft         1x rasterisation, for checking pacing quickly
//
// The build is made with a placeholder Mapbox token. No real token is needed or used: routes.mjs
// answers every Mapbox request locally. Note the build left in .next therefore has no working
// map; run `pnpm build` again before deploying from this checkout.
import { spawn, execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const args = process.argv.slice(2)
const has = flag => args.includes('--' + flag)
const PORT = 3217
const env = { ...process.env, NEXT_PUBLIC_MAPBOX_TOKEN: 'pk.capture-stub', OLLAMA_API_KEY: '' }
const run = (command, argv) => execFileSync(command, argv, { cwd: root, env, stdio: 'inherit' })
const passthrough = args.filter(arg => arg === '--draft')

if (has('edit-only')) {
  run('node', [resolve(here, 'edit.mjs')])
  process.exit(0)
}

if (!has('skip-build')) run('pnpm', ['build'])

const server = spawn('pnpm', ['exec', 'next', 'start', '-p', String(PORT)], { cwd: root, env, stdio: 'ignore', detached: true })
const stop = () => { try { process.kill(-server.pid) } catch { /* already gone */ } }
process.on('exit', stop)
process.on('SIGINT', () => process.exit(130))

const base = `http://localhost:${PORT}`
for (let attempt = 0; ; attempt++) {
  try { if ((await fetch(base + '/demo')).ok) break } catch { /* not up yet */ }
  if (attempt > 60) throw new Error('the site did not start on ' + base)
  await new Promise(resolve => setTimeout(resolve, 500))
}

run('node', [resolve(here, 'record.mjs'), '--base-url', base, ...passthrough])
if (!has('draft')) run('node', [resolve(here, 'edit.mjs')])
else console.log('Draft masters are in .capture/masters. Run without --draft for deliverable clips.')
