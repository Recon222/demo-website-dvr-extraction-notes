// Capture the camera posters from the running site, so the stills are the
// same shot the canvas takes over from.
//   pnpm dev   (in another shell), then:   node tools/camera/posters.cjs
const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const { mkdtempSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

const base = process.env.SITE ?? 'http://localhost:3000'
const size = 594
const poses = {
  visitor: 'pan=0&tilt=58&ir=0&zoom=1.22',
  phone: 'pan=40&tilt=56&ir=1&zoom=1',
  opener: 'pan=40&tilt=56&ir=1&zoom=1.34',
}
async function main() {
  const scratch = mkdtempSync(join(tmpdir(), 'posters-'))
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 2 })
  for (const [name, pose] of Object.entries(poses)) {
    await page.goto(`${base}/prototype/camera?w=${size}&h=${size}&bg=transparent&${pose}`)
    await page.waitForSelector('html[data-bench=ready]', { timeout: 60000 })
    // A dev server draws its indicator over the page. Keep it out of the stills.
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important }' })
    await page.waitForTimeout(400)
    const png = join(scratch, name + '.png')
    await page.locator('canvas').screenshot({ path: png, omitBackground: true })
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-vf', 'scale=900:-1', '-c:v', 'libwebp', '-quality', '80', `public/showcase/camera/poster-${name}.webp`])
    console.log('poster', name)
  }
  await browser.close()
}

main()
