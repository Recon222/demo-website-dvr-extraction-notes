'use client'

import { useEffect, useRef, useState } from 'react'
import type { Stop } from '../catalog'
import type { Frame } from '../useScrub'
import type { CameraScene, Pose } from './scene'

/** What the camera looks at while a stop is at rest. */
export type Subject = 'visitor' | 'phone' | 'wall'
export type Rest = { subject: Subject; ir: number; zoom: number }

/** The fixed poster poses. They are captured from the same scene (see docs/showcase.md). */
export const POSTERS = {
  visitor: '/showcase/camera/poster-visitor.webp',
  phone: '/showcase/camera/poster-phone.webp',
  opener: '/showcase/camera/poster-opener.webp',
} as const

const MAX_TILT = 58
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
const smooth = (n: number) => { const v = clamp(n); return v * v * (3 - 2 * v) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function rest(stop: Stop): Rest {
  switch (stop.kind) {
    case 'start': return { subject: 'visitor', ir: 0, zoom: 1.22 }
    case 'group': return { subject: 'phone', ir: 1, zoom: 1.34 }
    case 'feature': return { subject: 'phone', ir: 1, zoom: 1 }
    case 'wall': return { subject: 'wall', ir: 1, zoom: 1 }
    case 'close': return { subject: 'visitor', ir: 0, zoom: 1.3 }
  }
}

/**
 * Pan and tilt that point the lens from `from` at `to`, both in viewport
 * pixels. The page is flat, so the subject is placed `depth` pixels in front
 * of the wall the camera hangs from: that keeps every turn a three-quarter
 * turn with the lens and most of the IR ring still facing the visitor.
 */
export function aimAt(from: { x: number; y: number }, to: { x: number; y: number }, depth: number) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const pan = Math.atan2(dx, depth) * 180 / Math.PI
  const tilt = Math.acos(clamp(dy / Math.hypot(dx, dy, depth), -1, 1)) * 180 / Math.PI
  return { pan: clamp(pan, -58, 58), tilt: clamp(tilt, 26, MAX_TILT) }
}

/**
 * The pose for a picture position. Between two stops the ball turns from one
 * subject to the other while the IR ring and the zoom travel with it, so
 * leaving the hero is one move: the camera finds the handset as it lights.
 */
export function poseAt(position: number, stops: readonly Stop[], look: (subject: Subject) => { pan: number; tilt: number }): Pose {
  const i = Math.min(stops.length - 1, Math.max(0, Math.floor(position)))
  const j = Math.min(stops.length - 1, i + 1)
  const t = position - i
  const a = rest(stops[i])
  const b = rest(stops[j])
  const from = settle(look(a.subject), stops[i])
  const to = settle(look(b.subject), stops[j])
  const turn = smooth(t)
  return {
    pan: mix(from.pan, to.pan, turn),
    tilt: mix(from.tilt, to.tilt, turn),
    ir: mix(a.ir, b.ir, smooth((t - 0.1) / 0.7)),
    zoom: mix(a.zoom, b.zoom, turn),
  }
}

/**
 * A camera that tracks re-aims for every new subject. Each channel rests a
 * couple of degrees off the last one, so changing channel moves the ball.
 */
function settle(aim: { pan: number; tilt: number }, stop: Stop) {
  if (stop.kind !== 'feature') return aim
  const side = stop.channel % 2 ? -1 : 1
  return { pan: aim.pan + side * 2.4, tilt: Math.min(MAX_TILT, aim.tilt - (stop.channel % 3) * 1.3) }
}

/** How far a pose has come from facing the visitor to being on the handset, 0 to 1. */
export function reach(pose: { pan: number; tilt: number }, visitor: { pan: number; tilt: number }, phone: { pan: number; tilt: number }) {
  const whole = Math.hypot(phone.pan - visitor.pan, phone.tilt - visitor.tilt)
  if (whole < 1) return 1
  return clamp(1 - Math.hypot(phone.pan - pose.pan, phone.tilt - pose.tilt) / whole)
}

type Props = {
  stops: readonly Stop[]
  active: number
  subscribe: (listener: (frame: Frame) => void) => () => void
  /** A viewport point that outranks the stop's subject, such as a hovered key. */
  attention?: { x: number; y: number }
}

/**
 * The poster paints with the page. The WebGL scene is a separate chunk that
 * loads after first paint and fades in over the poster in the same box. If
 * WebGL is missing or the context is lost, the posters stay and swap by state.
 */
export function CameraRig({ stops, active, subscribe, attention }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const scene = useRef<CameraScene>(undefined)
  const pointer = useRef({ x: 0, y: 0 })
  const position = useRef(0)
  const wanted = useRef(attention)
  wanted.current = attention

  useEffect(() => {
    const host = box.current!
    const stage = host.closest<HTMLElement>('[data-stage]')!
    const centre = (element: Element | null) => {
      const r = element?.getBoundingClientRect()
      return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined
    }
    // The readout beside the mount shows the pose the camera was just given.
    const readout = stage.querySelector<HTMLElement>('[data-telemetry]')
    const fields = readout && { pan: readout.querySelector('[data-pan]')!, tilt: readout.querySelector('[data-tilt]')!, ir: readout.querySelector<HTMLElement>('[data-ir]')! }
    let shown = ''
    const write = (pose: Pose) => {
      if (!fields) return
      const pan = Math.round(pose.pan)
      const next = pan + '/' + Math.round(pose.tilt) + '/' + (pose.ir > 0.5)
      if (next === shown) return
      shown = next
      fields.pan.textContent = (pan < 0 ? '\u2212' : '+') + String(Math.abs(pan)).padStart(3, '0') + '\u00b0'
      fields.tilt.textContent = String(Math.round(pose.tilt)).padStart(3, '0') + '\u00b0'
      fields.ir.textContent = pose.ir > 0.5 ? 'On' : 'Off'
      fields.ir.dataset.on = String(pose.ir > 0.5)
    }
    const apply = () => {
      const frame = host.getBoundingClientRect()
      const lens = { x: frame.left + frame.width / 2, y: frame.top + frame.height * 0.28 }
      const depth = Math.max(240, innerHeight * 0.5)
      const visitor = { pan: pointer.current.x * 9, tilt: MAX_TILT - Math.max(0, pointer.current.y) * 7 }
      const look = (subject: Subject) => {
        if (subject === 'visitor') return wanted.current ? aimAt(lens, wanted.current, depth) : visitor
        const to = subject === 'phone' ? centre(stage.querySelector('[data-phone] .cal-display'))
          : wanted.current ?? centre(stage.querySelector('[data-wall]'))
        return to ? aimAt(lens, to, depth) : visitor
      }
      const pose = poseAt(position.current, stops, look)
      stage.style.setProperty('--lit', pose.ir.toFixed(3))
      stage.style.setProperty('--pan', pose.pan.toFixed(2))
      // The light the ring throws: it leaves the camera as the ball turns and lands on the handset.
      stage.style.setProperty('--throw', reach(pose, visitor, look('phone')).toFixed(3))
      // With no scene to report what it drew, the readout shows the pose asked for.
      if (!scene.current) write(pose)
      scene.current?.aim(pose)
    }
    const stop = subscribe(frame => {
      position.current = frame.position
      apply()
    })
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.current = { x: event.clientX / innerWidth * 2 - 1, y: event.clientY / innerHeight * 2 - 1 }
      apply()
    }
    addEventListener('pointermove', move, { passive: true })
    host.addEventListener('rig-update', apply)

    let cancelled = false
    const timers: number[] = []
    const sized = new ResizeObserver(() => {
      scene.current?.resize()
      apply()
    })
    sized.observe(host)
    const lose = () => {
      scene.current?.dispose()
      scene.current = undefined
      setLive(false)
    }
    const start = () => {
      if (cancelled || new URLSearchParams(location.search).has('nowebgl')) return
      const probe = document.createElement('canvas')
      if (!(probe.getContext('webgl2') ?? probe.getContext('webgl'))) return
      import('./scene').then(({ createCameraScene }) => createCameraScene(canvas.current!, lose, write)).then(made => {
        if (cancelled) return made.dispose()
        scene.current = made
        made.aim(poseAt(position.current, stops, () => ({ pan: 0, tilt: MAX_TILT })), true)
        setLive(true)
        if (position.current > 0.2) return apply()
        // Power-on self test, as a motorised turret does: a short sweep, then to work.
        // It waits until the canvas has taken over from the poster, so there is one camera on screen.
        apply()
        timers.push(window.setTimeout(() => { if (position.current < 0.2) scene.current?.aim({ pan: -20, tilt: 50 }) }, 1150))
        timers.push(window.setTimeout(() => { if (position.current < 0.2) scene.current?.aim({ pan: 18, tilt: 56 }) }, 1700))
        timers.push(window.setTimeout(apply, 2250))
      }).catch(() => { /* The poster is the fallback. */ })
    }
    // Let the copy and the phone paint and settle before fetching the 3D chunk.
    const idle = 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300)
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      if ('cancelIdleCallback' in window) cancelIdleCallback(idle as number)
      clearTimeout(idle as number)
      stop()
      sized.disconnect()
      removeEventListener('pointermove', move)
      host.removeEventListener('rig-update', apply)
      scene.current?.dispose()
      scene.current = undefined
    }
  }, [stops, subscribe])

  useEffect(() => { box.current?.dispatchEvent(new Event('rig-update')) }, [attention, active])

  const state = rest(stops[active])
  const shown = state.subject === 'visitor' ? 'visitor' : state.zoom > 1.1 ? 'opener' : 'phone'
  return <div className="w-rig" ref={box} data-live={live} data-size={state.zoom > 1.3 ? 'hero' : state.zoom > 1.1 ? 'large' : 'rest'} aria-hidden="true">
    {(Object.keys(POSTERS) as (keyof typeof POSTERS)[]).map(key =>
      <img key={key} src={POSTERS[key]} alt="" data-shown={key === shown} decoding="async" draggable={false} />)}
    <canvas ref={canvas} />
  </div>
}
