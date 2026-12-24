import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import type { Stop } from './catalog'
import { activeStop, copyStop, locate, optics, plan, scaleIndex, type Optics } from './optics'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText)

export type Box = { x: number; y: number; width: number; height: number }

/** What the lens canvas needs each frame. Written by the scroll, read by the renderer. */
export type Frame = {
  optics: Optics
  /** Position on the engraved scale, as a fractional stop index. */
  scale: number
  phone: Box
  hero: Box
  ring: Box
  face: Box
  width: number
  height: number
  /** Set by the canvas so a scroll can ask for exactly one new frame. */
  render?: () => void
}

const EMPTY: Box = { x: 0, y: 0, width: 0, height: 0 }
const box = (element: Element | null, origin: DOMRect): Box => {
  if (!element) return EMPTY
  const r = element.getBoundingClientRect()
  return { x: r.left - origin.left, y: r.top - origin.top, width: r.width, height: r.height }
}

/**
 * ScrollTrigger owns the clock. One trigger spans the whole track; the 3D
 * layer is redrawn from its position on every scroll frame, while copy is
 * switched at thresholds and resolves on its own short clock, so type is
 * whole wherever the wheel stops. With reduced motion the stops are plain
 * in-flow articles and no trigger exists.
 */
export function useTour(stops: Stop[]) {
  const root = useRef<HTMLElement>(null)
  const scheme = useMemo(() => plan(stops), [stops])
  const [active, setActive] = useState(0)
  const [copy, setCopy] = useState<number | null>(0)
  const [motion, setMotion] = useState(false)
  const [ready, setReady] = useState(false)
  const frame = useRef<Frame>({
    optics: optics(stops, scheme, 0), scale: 0, phone: EMPTY, hero: EMPTY, ring: EMPTY, face: EMPTY, width: 0, height: 0,
  })
  const unit = useRef(1)

  useLayoutEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce), (max-height: 420px)')
    const sync = () => setMotion(!still.matches)
    sync()
    setReady(true)
    still.addEventListener('change', sync)
    return () => still.removeEventListener('change', sync)
  }, [])

  useGSAP(() => {
    const host = root.current
    if (!host || !ready) return
    const marks = Array.from(host.querySelectorAll<HTMLElement>('[data-mark]'))

    if (!motion) {
      const read = () => {
        let at = 0
        marks.forEach((mark, i) => { if (mark.getBoundingClientRect().top < innerHeight * 0.5) at = i })
        setActive(at)
        setCopy(at)
      }
      addEventListener('scroll', read, { passive: true })
      read()
      return () => removeEventListener('scroll', read)
    }

    const track = host.querySelector<HTMLElement>('[data-track]')!
    const stage = host.querySelector<HTMLElement>('[data-stage]')!
    const phone = stage.querySelector('[data-phone]')
    const slot = (name: string) => stage.querySelector('[data-lens-slot="' + name + '"]')
    const slots = { hero: slot('hero'), ring: slot('ring'), face: slot('face') }
    let owner = -1
    let focused: number | null = -1

    // Body copy resolves a line at a time, so it is split wherever it wraps.
    const split = SplitText.create(stage.querySelectorAll('[data-lines]'), {
      type: 'lines', autoSplit: true, linesClass: 'vf-line',
      onSplit(self) {
        const counts = new Map<Element, number>()
        for (const line of self.lines as HTMLElement[]) {
          const section = line.closest('[data-stop]')!
          const n = counts.get(section) ?? Number(section.getAttribute('data-lead') ?? 0)
          line.style.setProperty('--n', String(n))
          counts.set(section, n + 1)
        }
      },
    })

    const draw = () => {
      const top = track.getBoundingClientRect().top
      const position = Math.max(0, Math.min(scheme.total, -top / unit.current))
      const place = locate(scheme, position)
      const o = optics(stops, scheme, position)
      const css = stage.style
      css.setProperty('--tour', o.tour.toFixed(4))
      css.setProperty('--defocus', o.defocus.toFixed(3))
      css.setProperty('--s', scaleIndex(place).toFixed(4))
      css.setProperty('--ring', (o.ring * (1 - o.face)).toFixed(4))
      css.setProperty('--shade', o.shade.toFixed(4))
      css.setProperty('--phone', o.phone.toFixed(4))
      css.setProperty('--macro', o.macro.toFixed(4))
      css.setProperty('--lit', o.lit.toFixed(4))
      css.setProperty('--face', o.face.toFixed(4))

      const origin = stage.getBoundingClientRect()
      const shot = frame.current
      shot.optics = o
      shot.scale = scaleIndex(place)
      shot.phone = box(phone, origin)
      shot.hero = box(slots.hero, origin)
      shot.ring = box(slots.ring, origin)
      shot.face = box(slots.face, origin)
      shot.width = origin.width
      shot.height = origin.height
      shot.render?.()

      const at = activeStop(stops, place)
      if (at !== owner) setActive(owner = at)
      const text = copyStop(stops, place)
      if (text !== focused) setCopy(focused = text)
    }

    const measure = () => {
      unit.current = stage.offsetHeight
      draw()
    }
    ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate: draw, onRefresh: measure })
    measure()
    // The trigger can report a jump before layout has moved. Drawing again on the
    // browser's own scroll event keeps the 3D layer on the position that is on screen.
    let queued = 0
    const follow = () => { queued ||= requestAnimationFrame(() => { queued = 0; draw() }) }
    addEventListener('scroll', follow, { passive: true })

    // A programmatic glide yields to the visitor's own scroll at once.
    const yieldScroll = () => gsap.killTweensOf(window)
    addEventListener('wheel', yieldScroll, { passive: true })
    addEventListener('touchstart', yieldScroll, { passive: true })

    // A deep link is resolved against the static layout the server sent.
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })

    return () => {
      removeEventListener('scroll', follow)
      cancelAnimationFrame(queued)
      removeEventListener('wheel', yieldScroll)
      removeEventListener('touchstart', yieldScroll)
      gsap.killTweensOf(window)
      split.revert()
      for (const name of ['--tour', '--defocus', '--s', '--ring', '--shade', '--phone', '--macro', '--lit', '--face']) stage.style.removeProperty(name)
    }
  }, { scope: root, dependencies: [motion, ready, stops, scheme], revertOnUpdate: true })

  const go = useCallback((index: number) => {
    const target = Math.max(0, Math.min(stops.length - 1, index))
    const element = document.getElementById(stops[target].id)
    if (!element) return
    const hash = '#' + element.id
    // Stepping through the tour is not navigation: Back leaves the page, it does not replay the steps.
    if (location.hash !== hash) history.replaceState(null, '', hash)
    const y = element.getBoundingClientRect().top + scrollY
    const near = motion && Math.abs(target - active) === 1
    gsap.killTweensOf(window)
    if (near) gsap.to(window, { scrollTo: { y, autoKill: false }, duration: target === 1 || active === stops.length - 1 || target === stops.length - 1 || target === 0 ? 1.6 : 0.7, ease: 'power2.inOut' })
    else window.scrollTo({ top: y, behavior: 'instant' })
  }, [stops, motion, active])

  return { root, active, copy, motion, ready, go, frame, scheme, unit }
}
