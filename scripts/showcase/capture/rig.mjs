// The capture rig: drives a page in headless Chromium on a faked clock and writes one frame per
// 1/30 s of page time. Nothing here runs in real time, so the footage is identical on a slow
// machine: JS timers, rAF and Date come from Playwright's clock, and CSS animations and
// transitions are paused and seeked by hand on every frame (the browser's animation clock does
// not follow the faked JS clock).
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

export const FPS = 30
/** iPhone 16 Pro logical size. The site's posters and phone frame use this aspect. */
export const SCREEN = { width: 402, height: 874 }
/** Output pixels. The page is rasterised at exactly this width, so nothing is resampled. */
export const OUTPUT = { width: 1080, height: 2348 }
export const SCALE = OUTPUT.width / SCREEN.width

/** Runs in the page. Seeks every CSS/Web animation forward by `dt` ms of page time. */
function installAnimationStepper() {
  const seen = new WeakSet()
  window.__captureStep = dt => {
    for (const animation of document.getAnimations()) {
      // A new animation has been running on the real clock since it was created. Restart it
      // from zero so its first captured frame is exactly one step in.
      const fresh = !seen.has(animation)
      if (fresh) seen.add(animation)
      if (animation.playState === 'finished') continue
      try {
        const at = fresh ? 0 : Number(animation.currentTime ?? 0)
        animation.pause()
        const end = animation.effect ? animation.effect.getComputedTiming().endTime : Infinity
        const next = at + dt * Math.abs(animation.playbackRate || 1)
        if (next >= Number(end)) animation.finish()
        else animation.currentTime = next
      } catch {
        // An animation cancelled mid-loop has nothing left to seek.
      }
    }
  }
}

/** Runs in the page. A soft dot that shows where the scripted finger lands. */
function installTouchDot() {
  const dot = document.createElement('div')
  dot.id = '__capture-touch'
  dot.style.cssText = [
    'position:fixed', 'left:0', 'top:0', 'width:30px', 'height:30px', 'margin:-15px 0 0 -15px',
    'border-radius:50%', 'background:rgba(255,255,255,0.30)', 'border:1.5px solid rgba(255,255,255,0.55)',
    'box-shadow:0 1px 6px rgba(0,0,0,0.35)', 'pointer-events:none', 'z-index:2147483647', 'opacity:0',
    'will-change:transform,opacity',
  ].join(';')
  document.documentElement.appendChild(dot)
  window.__captureTouch = (x, y, opacity, scale) => {
    dot.style.transform = `translate(${x}px,${y}px) scale(${scale})`
    dot.style.opacity = String(opacity)
  }
}

const even = n => Math.floor(n / 2) * 2
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = t => 1 - Math.pow(1 - t, 3)

export class Rig {
  /**
   * @param {object} options
   * @param {string} options.outDir where segment masters and the manifest go
   * @param {string} [options.now] the fictional wall-clock the app sees
   */
  static async launch({ outDir, now, timezone = 'UTC', geolocation, scale = SCALE, launchArgs = [], viewport = { width: 1100, height: 1000 } }) {
    const rig = new Rig()
    rig.outDir = outDir
    rig.scale = scale
    mkdirSync(outDir, { recursive: true })
    rig.browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', ...launchArgs] })
    rig.context = await rig.browser.newContext({
      viewport,
      deviceScaleFactor: scale,
      reducedMotion: 'no-preference',
      colorScheme: 'dark',
      locale: 'en-CA',
      timezoneId: timezone,
      geolocation,
      permissions: ['clipboard-read', 'clipboard-write', 'camera', 'microphone', 'geolocation'],
    })
    rig.page = await rig.context.newPage()
    rig.page.on('pageerror', error => console.error('[page error]', error.message))
    // Install the fake clock and stop it. Without the pause it keeps ticking in real time between
    // frames, and anything on a timer runs faster the slower the machine is.
    await rig.page.clock.install({ time: new Date(now) })
    await rig.page.clock.pauseAt(new Date(now))
    await rig.page.addInitScript(installAnimationStepper)
    rig.startedAt = new Date(now).getTime()
    rig.t = 0 // page time recorded so far, in frames
    rig.segments = []
    rig.recording = null
    rig.touch = { x: SCREEN.width / 2, y: SCREEN.height * 0.7, visible: false }
    return rig
  }

  /** The wall clock the page currently sees, in epoch ms. */
  pageTime() {
    return this.startedAt + Math.round((this.t * 1000) / FPS)
  }

  /**
   * Call once the page is up. `clip` is the element whose box is the phone screen, or a fixed
   * { x, y, width, height } box when the app fills the viewport.
   */
  async ready(clip) {
    await this.page.evaluate(installTouchDot)
    if (typeof clip.boundingBox === 'function') {
      this.clipLocator = clip
      await this.measure()
    } else {
      this.clip = clip
    }
  }

  async measure() {
    const box = await this.clipLocator.boundingBox()
    this.clip = { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }
  }

  /** Let the page settle off camera: real time for network and layout, page time for timers. */
  async settle(ms = 400) {
    const steps = Math.max(1, Math.round(ms / (1000 / FPS)))
    for (let i = 0; i < steps; i++) await this.tick()
    await this.page.waitForTimeout(60)
  }

  async tick() {
    const dt = 1000 / FPS
    await this.page.clock.runFor(Math.round((this.t + 1) * dt) - Math.round(this.t * dt))
    this.t += 1
    await this.page.evaluate(step => {
      if (window.__captureStep) window.__captureStep(step)
      if (window.__captureScrub) window.__captureScrub()
    }, dt)
  }

  // ---- recording -------------------------------------------------------------------------

  /** Start a named segment. Frames go to `<outDir>/<name>.mkv` as a near-lossless master. */
  async begin(name) {
    if (this.recording) throw new Error(`segment ${this.recording.name} is still open`)
    const file = join(this.outDir, name + '.mkv')
    const ffmpeg = spawn('ffmpeg', [
      '-v', 'error', '-nostdin', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      // Screenshots can come out a pixel over on the fractional device scale; trim to even output.
      '-vf', `crop=${even(SCREEN.width * this.scale)}:${even(SCREEN.height * this.scale)}:0:0`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '6', '-pix_fmt', 'yuv444p', '-g', '15', file,
    ], { stdio: ['pipe', 'inherit', 'inherit'] })
    const done = new Promise((resolve, reject) => {
      ffmpeg.on('error', reject)
      ffmpeg.on('close', code => (code === 0 ? resolve() : reject(new Error('ffmpeg exited ' + code))))
    })
    this.recording = { name, file, ffmpeg, done, frames: 0, marks: [] }
    console.log(`[rec] ${name}`)
  }

  /** Drop a named marker at the current frame of the open segment. */
  mark(label) {
    if (this.recording) this.recording.marks.push({ label, frame: this.recording.frames, t: +(this.recording.frames / FPS).toFixed(3) })
  }

  async end() {
    const rec = this.recording
    if (!rec) return
    this.recording = null
    rec.ffmpeg.stdin.end()
    await rec.done
    const segment = { name: rec.name, file: rec.file, frames: rec.frames, seconds: +(rec.frames / FPS).toFixed(3), marks: rec.marks }
    this.segments.push(segment)
    console.log(`[rec] ${rec.name} done, ${segment.seconds}s`)
    return segment
  }

  async frame() {
    await this.tick()
    const rec = this.recording
    if (!rec) return
    const shot = await this.page.screenshot({ type: 'jpeg', quality: 97, clip: this.clip, animations: 'allow', caret: 'initial', scale: 'device' })
    rec.frames += 1
    if (!rec.ffmpeg.stdin.write(shot)) await new Promise(resolve => rec.ffmpeg.stdin.once('drain', resolve))
  }

  /** Hold on the current screen for `ms` of page time. */
  async hold(ms) {
    const frames = Math.round((ms / 1000) * FPS)
    for (let i = 0; i < frames; i++) await this.frame()
  }

  /**
   * Keep rolling until `locator` is visible. Use it where the app waits on something that runs
   * in real time (a network stub, OCR, the camera opening), so the take cannot outrun the app.
   */
  async until(locator, { max = 6000, state = 'visible' } = {}) {
    const frames = Math.round((max / 1000) * FPS)
    for (let i = 0; i < frames; i++) {
      const visible = (await locator.count()) > 0 && (await locator.first().isVisible())
      if (visible === (state === 'visible')) return true
      await this.page.waitForTimeout(40)
      await this.frame()
    }
    throw new Error(`gave up waiting for ${locator} to be ${state}`)
  }

  /** The same wait, off camera. */
  async untilOffCamera(locator, { max = 15000 } = {}) {
    const started = Date.now()
    while (Date.now() - started < max) {
      if ((await locator.count()) > 0 && (await locator.first().isVisible())) return true
      await this.page.waitForTimeout(50)
      await this.tick()
    }
    throw new Error(`gave up waiting off camera for ${locator}`)
  }

  /** Off camera: tick until `locator` is no longer on the page (a splash, a loading cover). */
  async untilGoneOffCamera(locator, { max = 30000 } = {}) {
    const started = Date.now()
    while (Date.now() - started < max) {
      if ((await locator.count()) === 0) return true
      await this.page.waitForTimeout(50)
      await this.tick()
    }
    throw new Error(`gave up waiting off camera for ${locator} to go away`)
  }

  /** A full-resolution PNG of the current screen (for posters and checks). */
  async still(file) {
    await this.page.screenshot({ path: file, type: 'png', clip: this.clip, scale: 'device' })
  }

  async finish() {
    await this.end()
    writeFileSync(join(this.outDir, 'segments.json'), JSON.stringify(this.segments, null, 2))
    await this.browser.close()
  }

  // ---- the scripted finger ----------------------------------------------------------------

  async #dot(opacity, scale) {
    const { x, y } = this.touch
    await this.page.evaluate(([px, py, o, s]) => window.__captureTouch(px, py, o, s), [x, y, opacity, scale])
  }

  async point(target) {
    if (typeof target.boundingBox !== 'function') return target
    await target.scrollIntoViewIfNeeded().catch(() => {})
    const box = await target.boundingBox()
    if (!box) throw new Error('tap target is not visible: ' + target)
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }

  /**
   * Tap a locator or a point. The dot fades in on the target, presses, the click lands, and the
   * dot fades while the app responds. `after` is how long to keep rolling once the tap lands.
   */
  async tap(target, { after = 500, offset, click = true } = {}) {
    const point = await this.point(target)
    this.touch.x = point.x + (offset?.x ?? 0)
    this.touch.y = point.y + (offset?.y ?? 0)
    for (let i = 1; i <= 5; i++) { await this.#dot(easeOut(i / 5), 1.25 - 0.25 * easeOut(i / 5)); await this.frame() }
    for (let i = 1; i <= 3; i++) { await this.#dot(1, 1 - 0.18 * (i / 3)); await this.frame() }
    if (click) await this.page.mouse.click(this.touch.x, this.touch.y)
    for (let i = 1; i <= 7; i++) { await this.#dot(1 - easeOut(i / 7), 0.82 + 0.38 * easeOut(i / 7)); await this.frame() }
    await this.#dot(0, 1)
    await this.hold(after)
  }

  /** Type into the focused field at a readable pace. */
  async type(text, { cps = 22, after = 300 } = {}) {
    const framesPerChar = Math.max(1, Math.round(FPS / cps))
    for (const char of text) {
      await this.page.keyboard.type(char)
      for (let i = 0; i < framesPerChar; i++) await this.frame()
    }
    await this.hold(after)
  }

  /**
   * Scroll by `dy` px with a finger drag and an eased glide. `inside` is any element within the
   * scrolling area; its nearest scrollable ancestor is the one that moves.
   */
  async scroll(inside, dy, { ms = 900, after = 350, showTouch = true } = {}) {
    const handle = await inside.first().evaluateHandle(el => {
      for (let node = el; node; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node
      }
      return document.scrollingElement
    })
    const locator = handle.asElement()
    const start = await handle.evaluate(el => el.scrollTop)
    // Clamp to what is left to scroll, so the glide eases to a stop instead of hitting the end.
    const room = await handle.evaluate(el => el.scrollHeight - el.clientHeight)
    dy = Math.max(-start, Math.min(dy, room - start))
    const frames = Math.round((ms / 1000) * FPS)
    // The finger stays on the phone screen even when the scrolling box is taller than it.
    const raw = await locator.boundingBox()
    const top = Math.max(raw.y, this.clip.y + 90)
    const bottom = Math.min(raw.y + raw.height, this.clip.y + this.clip.height - 70)
    const box = { x: Math.max(raw.x, this.clip.x), y: top, width: Math.min(raw.width, this.clip.width), height: bottom - top }
    const x = box.x + box.width * 0.62
    const fromY = Math.min(box.y + box.height - 60, box.y + box.height * 0.5 + Math.sign(dy) * Math.min(Math.abs(dy), 220) / 2)
    for (let i = 1; i <= frames; i++) {
      const k = easeInOut(i / frames)
      await handle.evaluate((el, top) => { el.scrollTop = top }, start + dy * k)
      if (showTouch) {
        const drag = Math.min(1, (i / frames) / 0.55)
        this.touch.x = x
        this.touch.y = fromY - Math.sign(dy) * Math.min(Math.abs(dy), 220) * easeInOut(drag)
        const fade = i < 4 ? i / 4 : drag >= 1 ? Math.max(0, 1 - (i / frames - 0.55) / 0.15) : 1
        await this.#dot(fade, 0.9)
      }
      await this.frame()
    }
    await this.#dot(0, 1)
    await this.hold(after)
  }
}
