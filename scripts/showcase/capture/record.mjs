// Records the scripted job from the site's /demo into near-lossless segment masters.
//
//   node scripts/showcase/capture/record.mjs [--base-url http://localhost:3000] [--work <dir>]
//        [--only a,b] [--until name] [--draft]
//   node scripts/showcase/capture/record.mjs --job app --app-dir <scratch clone> [--base-url http://localhost:3220] ...
//
// --job picks the source: `demo` (this site's /demo, the default) or `app` (the React Native
// app's web export, see tools/app-capture). Each source keeps its own masters.
//
// --only records just the named segments (the rest still run, off camera, to build state).
// --draft rasterises at 1x for a quick look at pacing.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { buildCameraFeed, buildCameraFrames } from './fixtures/camera.mjs'
import { REQUEST_HTML } from './fixtures/job.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const args = process.argv.slice(2)
const option = name => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : undefined }
const work = resolve(option('work') ?? '.capture')
const only = option('only')?.split(',')
const until = option('until')
const draft = args.includes('--draft')
const job = option('job') ?? 'demo'
mkdirSync(work, { recursive: true })

// Fixtures that have to exist as files: the camera feed and the request PDF.
const helper = await chromium.launch()
const cameraFeed = await buildCameraFeed(helper, work)
const appJob = job === 'app' ? await import('../../../tools/app-capture/app-job.mjs') : null
const cameraFrames = appJob ? await buildCameraFrames(helper, appJob.DVR_CLOCK) : null
const pdfPage = await helper.newPage()
await pdfPage.setContent(REQUEST_HTML)
const requestPdf = join(work, 'Video request LR26-041287.pdf')
await pdfPage.pdf({ path: requestPdf, format: 'Letter' })
await helper.close()

let rig, segments
if (job === 'app') {
  const appDir = option('app-dir')
  if (!appDir) throw new Error('--job app needs --app-dir <scratch clone of the app>')
  const { openApp } = await import('../../../tools/app-capture/app-stage.mjs')
  segments = appJob.segments
  rig = await openApp({ outDir: join(work, 'app-masters'), baseUrl: option('base-url'), appDir: resolve(appDir), cameraFrames, scale: draft ? 1 : undefined, geolocation: appJob.START_GEOLOCATION, dvrClock: appJob.DVR_CLOCK })
} else {
  const { openDemo } = await import('./demo-stage.mjs')
  ;({ segments } = await import('./demo-job.mjs'))
  rig = await openDemo({ outDir: join(work, 'masters'), baseUrl: option('base-url'), cameraFeed, scale: draft ? 1 : undefined })
}
rig.page.setDefaultTimeout(8000)
const context = { rig, page: rig.page, phone: rig.phone, files: { requestPdf } }
const started = Date.now()
try {
  for (const segment of segments) {
    const record = !only || only.includes(segment.name)
    // A segment calls take() once its opening frame is on screen; everything before is set-up.
    context.take = async () => { if (record) await rig.begin(segment.name) }
    await segment.run(context)
    await rig.end()
    if (segment.name === until) break
  }
} catch (error) {
  await rig.page.screenshot({ path: join(work, 'failure.png'), clip: rig.clip }).catch(() => {})
  console.error(error)
  process.exitCode = 1
} finally {
  await rig.finish()
  writeFileSync(join(work, `record.${job}.json`), JSON.stringify({ job, draft, seconds: Math.round((Date.now() - started) / 1000) }, null, 2))
}
