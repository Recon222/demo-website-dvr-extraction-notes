// Opens the site's /demo for capture: resizes the phone screen to 402x874, squares its corners
// and removes the bezel so the clip is the bare app screen, then hands back a ready rig.
import { Rig, SCREEN } from './rig.mjs'
import { installRoutes } from './routes.mjs'
import { NOW, TIMEZONE, JOB } from './fixtures/job.mjs'
import { LIVE_MAP } from './mapbox-token.mjs'

const STAGE_CSS = `
  [data-phone="frame"] { width: ${SCREEN.width}px !important; padding: 0 !important; border-radius: 0 !important;
    background: none !important; box-shadow: none !important; transform: none !important; }
  [data-phone="frame"] > div:first-child { width: ${SCREEN.width}px !important; height: ${SCREEN.height}px !important;
    border-radius: 0 !important; box-shadow: none !important; }
  nextjs-portal { display: none !important; }
  /* Notices that only make sense inside the web demo. */
  [data-testid="boot-disclosure"], [data-capture-hidden] { display: none !important; }
`

/**
 * Runs in the page on every frame. The demo explains its own limits in a few places ("In the
 * demo ...", a Skip button on the lock screen). Those are true of the web demo and wrong for
 * footage that stands in for the app, so they are hidden rather than recorded.
 */
function installScrub() {
  const HIDE_TEXT = [/^in the demo$/i]
  const HIDE_LABEL = [/^skip the opening sequence$/i]
  window.__captureScrub = () => {
    const root = document.querySelector('[data-phone="frame"]')
    if (!root) return
    for (const el of root.querySelectorAll('button[aria-label]:not([data-capture-hidden])')) {
      if (HIDE_LABEL.some(rule => rule.test(el.getAttribute('aria-label')))) el.setAttribute('data-capture-hidden', '')
    }
    for (const el of root.querySelectorAll('div:not([data-capture-seen]), p:not([data-capture-seen])')) {
      el.setAttribute('data-capture-seen', '')
      if (el.childElementCount === 0 && HIDE_TEXT.some(rule => rule.test(el.textContent.trim()))) {
        el.parentElement?.setAttribute('data-capture-hidden', '')
      }
      if (el.childElementCount === 0 && /^Interactive demo/.test(el.textContent.trim())) el.textContent = el.textContent.replace(/^Interactive demo\s*·\s*/, '')
    }
  }
}

export async function openDemo({ outDir, baseUrl = 'http://localhost:3000', cameraFeed, scale } = {}) {
  const launchArgs = cameraFeed
    ? ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=' + cameraFeed]
    : []
  const rig = await Rig.launch({
    outDir, now: NOW, timezone: TIMEZONE, scale, launchArgs,
    geolocation: { latitude: JOB.site.lat, longitude: JOB.site.lng, accuracy: 6 },
  })
  const { page } = rig
  await installRoutes(page, { origin: new URL(baseUrl).origin, liveMap: LIVE_MAP })
  await page.addInitScript(installScrub)
  await page.goto(baseUrl + '/demo', { waitUntil: 'load' })
  await page.addStyleTag({ content: STAGE_CSS })
  // The clock is paused, so the page only gets on with mounting while it is ticked.
  await rig.untilOffCamera(page.locator('[data-phone="frame"]'), { max: 30000 })
  await rig.ready(page.locator('[data-phone="frame"] > div').first())
  rig.phone = page.locator('[data-phone="frame"]')
  await rig.settle(300)
  return rig
}
