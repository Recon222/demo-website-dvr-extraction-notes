import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { stops } from './chapters'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ramp = (n: number, lo: number, hi: number) => {
  const v = clamp((n - lo) / (hi - lo))
  return v * v * (3 - 2 * v)
}

/**
 * Native document scrolling is the clock. The anchored stops stay in normal
 * flow and a single handset stays mounted throughout the moving presentation.
 * In reduced motion each article instead has its own in-flow phone.
 */
export function useTrack() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [motion, setMotion] = useState(false)
  const [ready, setReady] = useState(false)
  const [still, setStill] = useState(false)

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
    const marks = host.querySelectorAll<HTMLElement>('[data-mark]')
    const origins = stage.querySelectorAll<HTMLElement>('[data-reading]')
    const phone = stage.querySelector<HTMLElement>('[data-phone]')
    let gap = 0
    let last = -1
    let frame = 0
    let position = 0
    let inspected: string | undefined

    const draw = () => {
      frame = 0
      if (host.hasAttribute('data-expanded')) return
      const offset = -host.getBoundingClientRect().top
      let at = 0
      if (!motion) {
        marks.forEach((mark, i) => {
          if (mark.getBoundingClientRect().top < innerHeight * 0.5) at = i
        })
      } else {
        const end = stops.length - 1
        const pos = Math.max(0, Math.min(end, offset / Math.max(1, gap)))
        position = pos
        at = pos >= 0.38 && pos < 0.5 ? 1 : Math.round(pos)
        const css = stage.style
        // Rotate the etched tracks in opposite directions in the background.
        css.setProperty('--turn', String(pos))
        if (pos < 1 || last <= 1) {
          css.setProperty('--fade', String(ramp(pos, 0.16, 0.4)))
          css.setProperty('--travel', String(ramp(pos, 0.2, 0.7)))
          css.setProperty('--reveal', String(ramp(pos, 0.36, 0.68)))
          css.setProperty('--land', String(ramp(pos, 0.69, 0.76)))
        }
        if (pos > end - 1 || last >= end - 1 || last < 0) {
          css.setProperty('--finish', String(ramp(pos, end - 0.72, end - 0.5)))
        }
      }
      if (last !== at) {
        last = at
        setActive(at)
      }
    }

    const measure = () => {
      if (host.hasAttribute('data-expanded')) {
        inspected = host.dataset.expanded
        return
      }
      // On rotation the distance between stops changes, sometimes by more
      // than half. Preserve the chapter and its progress, not the pixel offset.
      if (motion && phone) {
        const next = marks[0].getBoundingClientRect().height
        if (gap && Math.abs(next - gap) > 1) {
          window.scrollBy({ top: position * next + host.getBoundingClientRect().top, behavior: 'instant' })
        }
        gap = next
        // The destinations come from the two printed time fields in the
        // 603 × 1311 calibration capture. Measure untransformed boxes only.
        const targetX = phone.offsetLeft + phone.offsetWidth * 0.626
        const source = origins[0].parentElement!
        origins.forEach((origin, i) => {
          const targetY = phone.offsetTop + phone.offsetHeight * (i ? 0.393 : 0.294)
          origin.style.setProperty('--dx', targetX - source.offsetLeft - origin.offsetLeft - origin.offsetWidth / 2 + 'px')
          origin.style.setProperty('--dy', targetY - source.offsetTop - origin.offsetTop - origin.offsetHeight / 2 + 'px')
          origin.style.setProperty('--shrink', String(1 - phone.offsetWidth * 0.154 / origin.offsetWidth))
        })
      }
      if (inspected && !motion) {
        const article = document.getElementById(inspected)
        if (article) {
          const box = article.getBoundingClientRect()
          if (box.top >= innerHeight / 2 || box.bottom < innerHeight / 2) {
            article.scrollIntoView({ behavior: 'instant', block: 'center' })
          }
        }
      }
      inspected = undefined
      draw()
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const inspection = new MutationObserver(measure)
    inspection.observe(host, { attributes: true, attributeFilter: ['data-expanded'] })
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    if (phone) observer.observe(phone)
    origins.forEach(origin => observer.observe(origin))
    addEventListener('scroll', schedule, { passive: true })
    const id = location.hash.slice(1)
    if (id === 'features' || stops.includes(id)) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    measure()
    return () => {
      observer.disconnect()
      inspection.disconnect()
      removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
      // A manual or system motion change reuses the same stage. Reset the
      // dial before exposing the in-flow article and its static clock face.
      if (motion) {
        for (const property of ['--turn', '--fade', '--travel', '--reveal', '--land', '--finish']) {
          stage.style.removeProperty(property)
        }
      }
    }
  }, [motion, ready])

  const go = useCallback((index: number) => {
    const element = document.getElementById(stops[index])
    if (!element) return
    const target = '#' + element.id
    if (location.hash !== target) history.pushState(null, '', target)
    element.scrollIntoView({ behavior: motion && Math.abs(active - index) === 1 ? 'smooth' : 'instant' })
  }, [motion, active])

  return { root, active, motion, ready, go, still, setStill }
}
