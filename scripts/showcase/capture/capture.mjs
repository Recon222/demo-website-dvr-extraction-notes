// One command that re-records everything: builds the site, serves it, records the scripted job
// and cuts the clips and posters into public/showcase/screens.
//
//   pnpm showcase:capture                 full run (about 15 minutes)
//   pnpm showcase:capture --skip-build    reuse the existing .next build
//   pnpm showcase:capture --edit-only     re-cut from the masters already in .capture/
//   pnpm showcase:capture --draft         1x rasterisation, for checking pacing quickly
//   pnpm showcase:capture --app-dir <dir> also record the real app's web export (tools/app-capture)
//                                         and cut from it wherever clips.mjs has an app cut
//
// Mapbox: with a public token in the environment or .env.local (NEXT_PUBLIC_MAPBOX_TOKEN) the map
// is recorded on live tiles. Without one the build gets a placeholder token and routes.mjs draws a
// fictional town instead; in that case run `pnpm build` again before deploying from this checkout.
import { spawn, execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mapboxToken } from './mapbox-token.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const args = process.argv.slice(2)
const has = flag => args.includes('--' + flag)
const PORT = 3217
// With a token on this machine the demo is built with it and the map is recorded on live tiles.
const env = { ...process.env, NEXT_PUBLIC_MAPBOX_TOKEN: mapboxToken() ?? 'pk.capture-stub', OLLAMA_API_KEY: '' }
const run = (command, argv) => execFileSync(command, argv, { cwd: root, env, stdio: 'inherit' })
const passthrough = args.filter(arg => arg === '--draft')
const appDir = args.includes('--app-dir') ? resolve(args[args.indexOf('--app-dir') + 1]) : null
const APP_PORT = 3220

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

if (appDir) {
  // The app's export was built by tools/app-capture/setup.sh; serve it and record its job too.
  const appServer = spawn('node', [resolve(root, 'tools/app-capture/serve.mjs'), resolve(appDir, 'dist'), String(APP_PORT)], { cwd: root, stdio: 'ignore', detached: true })
  process.on('exit', () => { try { process.kill(-appServer.pid) } catch { /* already gone */ } })
  await new Promise(resolve => setTimeout(resolve, 1500))
  run('node', [resolve(here, 'record.mjs'), '--job', 'app', '--app-dir', appDir, '--base-url', `http://localhost:${APP_PORT}`, ...passthrough])
}
if (!has('draft')) run('node', [resolve(here, 'edit.mjs')])
else console.log('Draft masters are in .capture/masters. Run without --draft for deliverable clips.')
