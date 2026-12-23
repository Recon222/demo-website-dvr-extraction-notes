import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** `position` is a fractional stop index. `speed` is stops per second. */
export type Frame = { position: number; speed: number }
type Listener = (frame: Frame) => void

/** How long the page must hold still before the picture comes to rest. */
export const IDLE_MS = 150
/** Above this many stops per second the visitor is surfing, not reading. */
export const SURF_SPEED = 3.2

/** Scroll offset to fractional stop index. Stop `i` rests where its marker starts. */
export function locate(offset: number, tops: readonly number[]) {
  const last = tops.length - 1
  if (last < 1 || offset <= tops[0]) return 0
  if (offset >= tops[last]) return last
  let i = 0
  while (offset >= tops[i + 1]) i++
  return i + (offset - tops[i]) / (tops[i + 1] - tops[i])
}

/**
 * Where the picture should be for a scroll position. While the page moves it
 * follows the scroll. Once the page has held still it goes to the nearest
 * whole stop, so no resting scroll offset shows a half-finished transition.
 */
export function target(scrolled: number, idle: boolean) {
  return idle ? Math.round(scrolled) : scrolled
}

/** One step of the damped follow. Far jumps land at once instead of flying through every stop. */
export function follow(shown: number, goal: number, seconds: number, idle: boolean) {
  const gap = goal - shown
  if (Math.abs(gap) < 0.0015 || Math.abs(gap) > 2.5) return goal
  return shown + gap * (1 - Math.exp(-seconds * (idle ? 7 : 14)))
}

/**
 * Native document scrolling is the only input. The pinned stage shows one
 * picture position that every moving part reads: sections through the `--x`
 * custom property (their distance from the picture, in stops), the camera and
 * the phone through `subscribe`. React only hears about whole-stop changes.
 * In reduced motion nothing is pinned and each stop is an in-flow section.
 */
export function useScrub(ids: readonly string[]) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [motion, setMotion] = useState(false)
  const [ready, setReady] = useState(false)
  const [still, setStill] = useState(false)
  const listeners = useRef(new Set<Listener>())
  const frame = useRef<Frame>({ position: 0, speed: 0 })
  const poke = useRef(() => {})

  const subscribe = useCallback((listener: Listener) => {
    listeners.current.add(listener)
    listener(frame.current)
    return () => { listeners.current.delete(listener) }
  }, [])

  useLayoutEffect(() => {
    const preferStatic = matchMedia('(prefers-reduced-motion: reduce), (max-height: 330px)')
    const host = root.current!
    const sync = () => {
      if (!host.hasAttribute('data-expanded')) setMotion(!preferStatic.matches && !still)
    }
    const mode = new MutationObserver(sync)
    mode.observe(host, { attributes: true, attributeFilter: ['data-expanded'] })
    sync()
    setReady(true)
    preferStatic.addEventListener('change', sync)
    return () => {
      mode.disconnect()
      preferStatic.removeEventListener('change', sync)
    }
  }, [still])

  useLayoutEffect(() => {
    const host = root.current
    if (!host || !ready) return
    const stage = host.querySelector<HTMLElement>('[data-stage]')!
    const marks = Array.from(host.querySelectorAll<HTMLElement>('[data-mark]'))
    const sections = Array.from(stage.querySelectorAll<HTMLElement>('[data-stop]'))
    const hash = location.hash.slice(1)
    const linked = hash === 'features' ? document.getElementById('features') : ids.includes(hash) ? document.getElementById(hash) : null
    linked?.scrollIntoView({ behavior: 'instant' })

    if (!motion) {
      let pending = 0
      let last = -1
      const read = () => {
        pending = 0
        if (host.hasAttribute('data-expanded')) return
        let at = 0
        marks.forEach((mark, i) => { if (mark.getBoundingClientRect().top < innerHeight * 0.5) at = i })
        if (at !== last) setActive(last = at)
      }
      const schedule = () => { pending ||= requestAnimationFrame(read) }
      addEventListener('scroll', schedule, { passive: true })
      addEventListener('resize', schedule)
      read()
      return () => {
        removeEventListener('scroll', schedule)
        removeEventListener('resize', schedule)
        cancelAnimationFrame(pending)
      }
    }

    let tops: number[] = []
    let scrolled = 0
    let shown = -1
    let moved = 0
    let ticking = false
    let whole = -1
    let speed = 0
    let previous = { at: 0, time: 0 }

    const read = () => {
      scrolled = locate(-host.getBoundingClientRect().top, tops)
    }
    const paint = () => {
      stage.style.setProperty('--v', shown.toFixed(4))
      sections.forEach((section, i) => {
        const x = shown - i
        if (Math.abs(x) < 1) {
          section.style.setProperty('--x', x.toFixed(4))
          section.dataset.near = ''
        } else if ('near' in section.dataset) {
          delete section.dataset.near
          section.style.removeProperty('--x')
        }
      })
      const at = Math.round(shown)
      if (at !== whole) setActive(whole = at)
      frame.current = { position: shown, speed }
      listeners.current.forEach(listener => listener(frame.current))
    }
    const tick = () => {
      const now = performance.now()
      const idle = now - moved > IDLE_MS
      const seconds = Math.min(0.05, gsap.ticker.deltaRatio() / 60)
      const span = (now - previous.time) / 1000
      if (span > 0.03) {
        speed = speed * 0.6 + Math.abs(scrolled - previous.at) / span * 0.4
        previous = { at: scrolled, time: now }
      }
      const surfing = !idle && speed > SURF_SPEED
      if (surfing !== host.hasAttribute('data-surf')) host.toggleAttribute('data-surf', surfing)
      const goal = target(scrolled, idle)
      const next = follow(shown, goal, seconds, idle)
      if (next !== shown) {
        shown = next
        paint()
      } else if (idle) {
        speed = 0
        ticking = false
        gsap.ticker.remove(tick)
      }
    }
    const wake = () => {
      if (host.hasAttribute('data-expanded')) return
      moved = performance.now()
      read()
      if (!ticking) {
        ticking = true
        previous = { at: scrolled, time: moved }
        gsap.ticker.add(tick)
      }
    }
    const measure = () => {
      if (host.hasAttribute('data-expanded')) return
      const before = tops
      tops = marks.map(mark => mark.offsetTop)
      // On rotation the distance between stops changes. Keep the stop and the
      // progress through it, not the pixel offset.
      if (before.length && before.some((top, i) => Math.abs(top - tops[i]) > 1) && shown >= 0) {
        const i = Math.min(tops.length - 2, Math.floor(scrolled))
        const offset = tops[i] + (scrolled - i) * (tops[i + 1] - tops[i])
        window.scrollBy({ top: offset + host.getBoundingClientRect().top, behavior: 'instant' })
      }
      read()
      if (shown < 0) shown = target(scrolled, true)
      paint()
      wake()
    }
    poke.current = () => { paint() }

    const trigger = ScrollTrigger.create({ trigger: host, start: 'top bottom', end: 'bottom top', onUpdate: wake })
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    const inspection = new MutationObserver(measure)
    inspection.observe(host, { attributes: true, attributeFilter: ['data-expanded'] })
    measure()
    return () => {
      trigger.kill()
      observer.disconnect()
      inspection.disconnect()
      gsap.ticker.remove(tick)
      host.removeAttribute('data-surf')
      stage.style.removeProperty('--v')
      sections.forEach(section => {
        delete section.dataset.near
        section.style.removeProperty('--x')
      })
      poke.current = () => {}
    }
  }, [motion, ready, ids])

  const go = useCallback((index: number) => {
    const element = document.getElementById(ids[index])
    if (!element) return
    const hash = '#' + element.id
    if (location.hash !== hash) history.pushState(null, '', hash)
    element.scrollIntoView({ behavior: motion && Math.abs(active - index) === 1 ? 'smooth' : 'instant' })
  }, [motion, active, ids])

  /** Repaint the current frame, for listeners whose own inputs changed. */
  const refresh = useCallback(() => poke.current(), [])

  return { root, active, motion, ready, go, still, setStill, subscribe, refresh }
}
