// Captures from the running site (default http://localhost:3000). Run from the repository root:
//
//   node scripts/showcase/capture.mjs stills    lens stills for public/showcase/lens (posters and fallbacks)
//   node scripts/showcase/capture.mjs preview   key frames and one scroll video for docs/concepts/playback/preview
//   node scripts/showcase/capture.mjs stats     draw calls, triangles, textures, transferred bytes, long tasks
//
// The container's WebGL is software rendered, so nothing here measures frame rate.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const [command = 'preview'] = process.argv.slice(2)
const site = process.env.SITE ?? 'http://localhost:3000'
const args = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
const ffmpeg = (...list) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...list], { stdio: 'inherit' })
const settle = (page, ms = 1600) => page.waitForTimeout(ms)
const scrollTo = (page, screens) => page.evaluate(y => window.scrollTo(0, y * innerHeight), screens)

/** Scroll offsets, in screens, of every stop on the page, read from the anchors. */
const stopsOf = page => page.evaluate(() => Array.from(document.querySelectorAll('.pb-markers > div'))
  .map(el => ({ id: el.id, at: parseFloat(el.style.top.replace('calc(', '')) })))

const browser = await chromium.launch({ args })
try {
  if (command === 'stills') await stills()
  else if (command === 'stats') await stats()
  else await preview()
} finally {
  await browser.close()
}

/**
 * The stills are cut from the same box the stylesheet places them in, framed on
 * the phone: from 3.2 phone-widths left of the screen's centre to 0.8 right of
 * it, and from one phone-width above to 1.3 below. At 1440x900, the viewport they are
 * captured at, a still and the canvas coincide.
 */
async function stills() {
  const out = resolve('public/showcase/lens')
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 })
  for (const name of ['0', '1', '2', '3', '4', '5', 'whole']) {
    await page.goto(`${site}/?lens-still=${name}`, { waitUntil: 'load' })
    await page.waitForSelector('.pb[data-lens=drawn]')
    await settle(page, 4000)
    const phone = await page.locator('[data-phone]').boundingBox()
    const w = phone.width, cx = phone.x + w / 2, cy = phone.y + phone.height / 2
    const clip = { x: cx - 3.2 * w, y: cy - w, width: 4 * w, height: 2.3 * w }
    const png = join(out, `still-${name}.png`)
    await page.screenshot({ path: png, clip, omitBackground: true })
    ffmpeg('-i', png, '-c:v', 'libwebp', '-q:v', '80', '-vf', 'scale=1440:-2', join(out, `still-${name}.webp`))
    rmSync(png)
    console.log('still', name, JSON.stringify(clip))
  }

  // The narrow still: the whole stage of a phone-sized viewport, with the camera whole.
  const narrow = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await narrow.goto(`${site}/?lens-still=whole`, { waitUntil: 'load' })
  await narrow.waitForSelector('.pb[data-lens=drawn]')
  await settle(narrow, 4000)
  const shot = join(out, 'still-narrow.png')
  await narrow.screenshot({ path: shot, omitBackground: true })
  ffmpeg('-i', shot, '-c:v', 'libwebp', '-q:v', '80', join(out, 'still-narrow.webp'))
  rmSync(shot)
}

async function preview() {
  const out = resolve('docs/concepts/playback/preview')
  mkdirSync(out, { recursive: true })
  for (const [tag, width, height] of [['1440x900', 1440, 900], ['390x844', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 })
    await page.goto(site, { waitUntil: 'load' })
    await page.waitForSelector('.pb[data-lens=drawn]')
    await settle(page, 3000)
    const stops = await stopsOf(page)
    const at = id => stops.find(stop => stop.id === id).at
    const frames = [
      ['01-landing', 0], ['02-handoff', 0.55], ['03-handoff-filter', 0.86], ['04-act-opener', at(stops[1].id) + 0.05],
      ['05-chapter', at('import') + 0.05], ['06-act-three', at('act-report-export') + 0.05], ['07-mid-tour', at('reports') + 0.05],
      ['08-last-chapter', at(stops[stops.length - 2].id) + 0.05], ['09-closing', at('try-dvren') + 0.05],
    ]
    for (const [name, screens] of frames) {
      await scrollTo(page, screens)
      await settle(page)
      await page.screenshot({ path: join(out, `${tag}-${name}.jpg`), quality: 86 })
    }
    if (width > 900) {
      await page.click('.pb-header button')
      await settle(page, 700)
      await page.screenshot({ path: join(out, `${tag}-10-index.jpg`), quality: 86 })
    }
    await page.close()
  }

  // Reduced motion, as a still of the top of the document.
  const still = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const calm = await still.newPage()
  await calm.goto(site, { waitUntil: 'load' })
  await calm.screenshot({ path: join(out, '1440x900-11-reduced-motion.jpg'), quality: 86 })
  await calm.evaluate(() => document.querySelector('#import').scrollIntoView())
  await calm.screenshot({ path: join(out, '1440x900-12-reduced-motion-chapter.jpg'), quality: 86 })
  await still.close()

  // One continuous scroll of the whole page. Frames are stepped, not recorded in
  // real time, so the software renderer's speed does not show in the result.
  const dir = join(out, '.frames')
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir)
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
  await page.goto(site, { waitUntil: 'load' })
  await page.waitForSelector('.pb[data-lens=drawn]')
  await settle(page, 3000)
  const total = await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) / innerHeight)
  const fps = 12, perScreen = 2.4
  const count = Math.round(total * perScreen * fps)
  for (let i = 0; i <= count; i++) {
    await scrollTo(page, (i / count) * total)
    await page.waitForTimeout(140)
    await page.screenshot({ path: join(dir, String(i).padStart(5, '0') + '.jpg'), quality: 80 })
  }
  ffmpeg('-framerate', String(fps), '-i', join(dir, '%05d.jpg'), '-c:v', 'libx264', '-crf', '27', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(out, 'scroll-1280x720.mp4'))
  rmSync(dir, { recursive: true, force: true })
  console.log(readdirSync(out).join('\n'))
}

async function stats() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const transfers = []
  const logs = []
  page.on('console', message => {
    if (['error', 'warning'].includes(message.type()) && !message.text().includes('GL Driver Message')) logs.push(message.text())
  })
  page.on('pageerror', error => logs.push('pageerror: ' + error.message))
  const client = await page.context().newCDPSession(page)
  await client.send('Network.enable')
  const urls = new Map()
  client.on('Network.responseReceived', event => urls.set(event.requestId, event.response.url))
  client.on('Network.loadingFinished', event => transfers.push([urls.get(event.requestId), event.encodedDataLength]))
  await page.addInitScript(() => {
    window.__long = []
    new PerformanceObserver(list => list.getEntries().forEach(entry => window.__long.push(Math.round(entry.duration))))
      .observe({ type: 'longtask', buffered: true })
  })
  await page.goto(site, { waitUntil: 'load' })
  await page.waitForSelector('.pb[data-lens=drawn]')
  await settle(page, 3000)
  const total = await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) / innerHeight)
  for (let s = 0; s <= total; s += 0.25) {
    await scrollTo(page, s)
    await page.waitForTimeout(120)
  }
  await settle(page)
  const sum = match => transfers.filter(([url]) => url && match(url)).reduce((bytes, [, size]) => bytes + size, 0)
  const report = {
    renderer: await page.evaluate(() => window.__lensInfo?.() ?? null),
    transferredBytes: {
      lensModel: sum(url => url.endsWith('lens.glb')),
      lensStills: sum(url => /lens\/still-/.test(url)),
      scripts: sum(url => url.includes('/_next/') && url.includes('.js')),
      video: sum(url => url.endsWith('.mp4')),
      everything: sum(() => true),
    },
    longTasksMs: await page.evaluate(() => window.__long),
    console: logs,
  }
  console.log(JSON.stringify(report, null, 2))
}
