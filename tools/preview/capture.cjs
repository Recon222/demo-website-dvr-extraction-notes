// Capture the owner preview: stills of the key states and one continuous
// scroll of the whole page.
//   pnpm build && pnpm start   (in another shell), then:   node tools/preview/capture.cjs
// Time is driven by Playwright's clock, so the scroll film is smooth however
// slowly this machine renders WebGL.
const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const { mkdirSync, mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

const base = process.env.SITE ?? 'http://localhost:3000'
const out = 'docs/concepts/housing/preview'
const args = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
const stills = [
  ['01-landing', '/', 'start'],
  ['02-group-opener', '/', 'group-on-scene'],
  ['03-feature', '/', 'notes'],
  ['04-feature-no-capture-yet', '/', 'media-library'],
  ['05-wall', '/', 'channels'],
  ['06-close', '/', 'try-dvren'],
  ['07-landing-black-finish', '/?finish=black', 'start'],
  ['08-feature-black-finish', '/?finish=black', 'notes'],
]

async function main() {
  mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args })
  for (const [name, width, height, scale, mobile] of [['1440x900', 1440, 900, 2, false], ['390x844', 390, 844, 3, true]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: mobile, hasTouch: mobile })
    const page = await context.newPage()
    for (const [label, path, hash] of stills) {
      await page.goto(base + path + '#' + hash)
      await page.reload()
      await page.waitForSelector('.w-rig[data-live=true]', { timeout: 60000 })
      await page.waitForTimeout(1800)
      const png = join(out, `${label}-${name}.png`)
      await page.screenshot({ path: png })
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '86', png.replace('.png', '.webp')])
      rmSync(png)
    }
    await context.close()
  }

  // The scroll film: 30 frames a second of page time, 1440x900.
  const frames = mkdtempSync(join(tmpdir(), 'scroll-'))
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await page.goto(base + '/')
  await page.waitForSelector('.w-rig[data-live=true]', { timeout: 60000 })
  // Take over the clock only once the power-on sweep is over and the walkthrough has started,
  // so no animation is caught half way through a change of time base.
  await page.waitForTimeout(6000)
  await page.clock.install()
  const tops = await page.evaluate(() => [...document.querySelectorAll('[data-mark]')].map(mark => mark.getBoundingClientRect().top + scrollY))
  let n = 0
  const shoot = async () => {
    await page.clock.runFor(1000 / 30)
    await page.screenshot({ path: join(frames, String(n++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 })
  }
  for (let i = 0; i < 30; i++) await shoot()
  for (let stop = 1; stop < tops.length; stop++) {
    // Travel to the stop in a second with an eased wheel, then rest on it.
    const from = tops[stop - 1]
    // The handoff and the first pick are the moments to watch: they get three seconds each.
    const steps = stop <= 2 ? 90 : 34
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const eased = t * t * (3 - 2 * t)
      await page.evaluate(y => window.scrollTo(0, y), from + (tops[stop] - from) * eased)
      await shoot()
    }
    for (let i = 0; i < (stop <= 2 ? 34 : 24); i++) await shoot()
  }
  await browser.close()
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', join(frames, '%05d.jpg'),
    '-vf', 'scale=1280:800', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(out, 'scroll-1440x900.mp4')])
  rmSync(frames, { recursive: true })
  console.log('preview written to', out)
}

main()
