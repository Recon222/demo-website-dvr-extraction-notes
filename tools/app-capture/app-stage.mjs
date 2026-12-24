// Opens the React Native app's web export for capture. The app fills a 402x874 viewport (an
// iPhone 16 Pro in points); this stage supplies what the browser lacks to make that read as the
// phone: safe-area insets, the status bar and home indicator, the app's bundled fonts, and local
// answers for every outside request. See README.md for what is and is not the app's own UI.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Rig, SCREEN } from '../../scripts/showcase/capture/rig.mjs'
import { installRoutes } from '../../scripts/showcase/capture/routes.mjs'
import { NOW, TIMEZONE, JOB, EXTRACTED, REQUEST_TEXT } from '../../scripts/showcase/capture/fixtures/job.mjs'
import { LIVE_MAP, mapboxToken } from '../../scripts/showcase/capture/mapbox-token.mjs'

/** iPhone 16 Pro, portrait. */
const INSETS = { top: 59, bottom: 34, left: 0, right: 0 }

const FONTS = ['BarlowSemiCondensed-Medium', 'BarlowSemiCondensed-SemiBold', 'ShareTechMono-Regular']

const STAGE_CSS = `
  ${FONTS.map(name => `@font-face { font-family: "${name}"; src: url("/__capture/fonts/${name}.ttf") format("truetype"); font-display: block; }`).join('\n  ')}
  /* react-native-web leaves inputs static, so the field's painted face covers the typed text. */
  input, textarea { position: relative; }
  /* The toast host's wrapper should let taps through (it does on the phone). */
  div:has(> div > [data-testid="toastAnimatedContainer"]) { pointer-events: none !important; }
  /* Tab labels are squeezed to a sliver on web; on the phone they sit under the icon. */
  [role="tab"] * { flex-shrink: 0 !important; overflow: visible !important; }
  html, body { background: #002853; overscroll-behavior: none; }
  ::-webkit-scrollbar { display: none; }
  /* expo-camera mirrors its web preview as if it were a selfie camera. */
  video { transform: none !important; }
  #__capture-chrome { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; font-family: Inter, -apple-system, system-ui, sans-serif; }
  #__capture-chrome .island { position: absolute; top: 11px; left: 50%; width: 124px; height: 36px; margin-left: -62px; border-radius: 20px; background: #000; }
  #__capture-chrome .time { position: absolute; top: 19px; left: 0; width: 139px; text-align: center; font-size: 16px; font-weight: 600; letter-spacing: 0.2px; color: #f4f7fa; font-variant-numeric: tabular-nums; }
  #__capture-chrome .right { position: absolute; top: 22px; right: 30px; display: flex; align-items: center; gap: 6px; }
  #__capture-chrome .home { position: absolute; bottom: 8px; left: 50%; width: 139px; height: 5px; margin-left: -69.5px; border-radius: 3px; background: rgba(244,247,250,0.5); }
`

/** Runs in the page: draws the iOS status bar and home indicator the browser does not have. */
function installChrome(css) {
  const mount = () => {
    if (document.getElementById('__capture-chrome')) return
    const style = document.createElement('style')
    style.textContent = css
    document.head.appendChild(style)
    const chrome = document.createElement('div')
    chrome.id = '__capture-chrome'
    chrome.innerHTML = `
      <div class="time">9:41</div><div class="island"></div>
      <div class="right">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="#f4f7fa"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="#f4f7fa"><path d="M8.5 2C5.6 2 2.9 3.1.9 5l1.4 1.4C4 4.9 6.1 4 8.5 4s4.5.9 6.2 2.4L16.1 5C14.1 3.1 11.4 2 8.5 2zm0 4c-1.7 0-3.3.7-4.5 1.8L8.5 12l4.5-4.2C11.8 6.7 10.2 6 8.5 6z"/></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.5" y="0.5" width="22" height="12" rx="3.5" stroke="#f4f7fa" stroke-opacity="0.5"/><rect x="2" y="2" width="19" height="9" rx="2" fill="#f4f7fa"/><rect x="24" y="4.5" width="2" height="4" rx="1" fill="#f4f7fa" fill-opacity="0.6"/></svg>
      </div>
      <div class="home"></div>`
    document.body.appendChild(chrome)
  }
  if (document.body) mount()
  else document.addEventListener('DOMContentLoaded', mount)
}

/**
 * Runs in the page. The app keeps media under file:///capture/... paths (the stand-in file system),
 * which a browser will not load. Wherever such a path reaches an image, video or background, swap
 * in the blob or data URL the stand-in holds for it.
 */
function installMediaResolver() {
  const resolve = value => {
    if (typeof value !== 'string' || !value.includes('file:///capture/') || !window.__captureFsResolve) return value
    return value.replace(/file:\/\/\/capture\/[^"')\s]+/g, uri => window.__captureFsResolve(uri) || uri)
  }
  for (const proto of [HTMLImageElement.prototype, HTMLMediaElement.prototype, HTMLSourceElement.prototype]) {
    for (const property of ['src', 'srcset']) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, property)
      if (descriptor && descriptor.set) Object.defineProperty(proto, property, { ...descriptor, set(value) { descriptor.set.call(this, resolve(value)) } })
    }
  }
  const REWRITTEN = new Set(['src', 'srcset', 'style', 'poster', 'href'])
  const setAttribute = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (name, value) { return setAttribute.call(this, name, REWRITTEN.has(String(name).toLowerCase()) ? resolve(value) : value) }
  const setProperty = CSSStyleDeclaration.prototype.setProperty
  CSSStyleDeclaration.prototype.setProperty = function (name, value, priority) { return setProperty.call(this, name, resolve(value), priority) }
  const background = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'backgroundImage')
  if (background && background.set) Object.defineProperty(CSSStyleDeclaration.prototype, 'backgroundImage', { ...background, set(value) { background.set.call(this, resolve(value)) } })
}

/**
 * Runs in the page. Replaces the camera with a drawn frame on a canvas. `window.__captureCamera`
 * picks the frame: 'portrait' (the recorder monitor, upright) or 'sideways' (the same monitor as a
 * phone held in landscape sees it, which is how the app's clock capture is designed to be used).
 */
function installCamera(frames) {
  window.__captureCamera = 'portrait'
  const images = {}
  for (const [name, url] of Object.entries(frames)) { images[name] = new Image(); images[name].src = url }
  const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  navigator.mediaDevices.getUserMedia = async constraints => {
    if (!constraints || !constraints.video) return original(constraints)
    const canvas = document.createElement('canvas')
    canvas.width = 720
    canvas.height = 1280
    const context = canvas.getContext('2d')
    const draw = () => { const image = images[window.__captureCamera]; if (image && image.complete) context.drawImage(image, 0, 0, canvas.width, canvas.height) }
    draw()
    const timer = setInterval(draw, 100)
    const stream = canvas.captureStream(15)
    stream.getTracks().forEach(track => track.addEventListener('ended', () => clearInterval(timer)))
    return stream
  }
}

/**
 * @param {object} options
 * @param {string} options.appDir the scratch clone of the app (fonts are read from its assets)
 * @param {string} options.baseUrl where its web export is served
 */
export async function openApp({ outDir, baseUrl = 'http://localhost:3220', appDir, cameraFrames, scale, geolocation, dvrClock = '' } = {}) {
  // The fake device only answers the permission prompt and the microphone; the picture comes
  // from installCamera().
  const launchArgs = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
  const rig = await Rig.launch({
    outDir, now: NOW, timezone: TIMEZONE, scale, launchArgs, viewport: { ...SCREEN },
    geolocation: geolocation ?? { latitude: JOB.site.lat, longitude: JOB.site.lng, accuracy: 6 },
  })
  const { page } = rig
  // CAPTURE_PROBE=1 prints the page's console errors, for working out why a screen misbehaves.
  if (process.env.CAPTURE_PROBE) page.on('console', message => { if (message.type() === 'error') console.log('[page]', message.text().slice(0, 240)) })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: INSETS })

  await installRoutes(page, { origin: new URL(baseUrl).origin, liveMap: LIVE_MAP })
  // Nothing recorded here should reach the owner's error reporting.
  await page.route(/sentry\.io/, route => route.abort())
  // The app's HTTP time check, answered with the page's own (stepped) clock.
  await page.route(/api\.ipgeolocation\.io\/timezone/, route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ timezone: 'UTC', date_time_unix: rig.pageTime() / 1000 }),
  }))
  await page.route('**/__capture/fonts/*.ttf', route => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop())
    route.fulfill({ status: 200, contentType: 'font/ttf', body: readFileSync(join(appDir, 'assets/fonts', name)) })
  })
  await page.addInitScript(installChrome, STAGE_CSS)
  await page.addInitScript(installMediaResolver)
  // expo-location's web build asks for a fix of any age, so the browser would hand back its first
  // one for the whole session. Ask for a fresh fix each time, as a phone's GPS gives.
  await page.addInitScript(() => {
    const getCurrentPosition = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation)
    navigator.geolocation.getCurrentPosition = (success, failure, options) => getCurrentPosition(success, failure, { ...options, maximumAge: 0 })
  })
  if (cameraFrames) {
    await page.addInitScript(installCamera, { portrait: cameraFrames.portrait, sideways: cameraFrames.sideways })
    await page.addInitScript(photo => { window.__captureOcrPhoto = photo }, { uri: cameraFrames.landscape, width: 1280, height: 720 })
  }
  // What the web stand-ins hand back to the app (see overlay/web-stubs).
  await page.addInitScript(fixtures => Object.assign(window, fixtures), {
    __captureRequestName: `Video request ${JOB.caseNumber}.pdf`,
    __captureRequestText: REQUEST_TEXT,
    __captureModelReply: JSON.stringify(EXTRACTED),
    __captureOcrText: dvrClock,
    // Handed to the map stand-in at run time, so the token is never baked into the app's bundle.
    __captureMapboxToken: mapboxToken(),
  })

  await page.goto(baseUrl + '/', { waitUntil: 'load' })
  await rig.ready({ x: 0, y: 0, ...SCREEN })
  rig.phone = page.locator('body')
  // Sit through the splash off camera. Its video plays in real time, the app's timers on ours.
  await rig.untilOffCamera(page.locator('video[src*="splash"]'), { max: 30000 })
  await rig.untilGoneOffCamera(page.locator('video[src*="splash"]'), { max: 60000 })
  await rig.settle(600)
  return rig
}
