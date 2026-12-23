'use client'

import { useEffect, useRef, useState } from 'react'
import type { Stop } from '../catalog'
import type { Frame } from '../useScrub'
import type { CameraScene, Pose } from './scene'

/** What the camera looks at while a stop is at rest. */
export type Subject = 'visitor' | 'phone' | 'copy' | 'wall'
export type Rest = { subject: Subject; ir: number; zoom: number }

/** The fixed poster poses. They are captured from the same scene (see docs/showcase.md). */
export const POSTERS = {
  visitor: '/showcase/camera/poster-visitor.webp',
  phone: '/showcase/camera/poster-phone.webp',
  night: '/showcase/camera/poster-night.webp',
} as const

const MAX_TILT = 63
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
const smooth = (n: number) => { const v = clamp(n); return v * v * (3 - 2 * v) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function rest(stop: Stop): Rest {
  switch (stop.kind) {
    case 'start': return { subject: 'visitor', ir: 0, zoom: 1.2 }
    case 'group': return { subject: 'visitor', ir: 1, zoom: 1.4 }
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
  return { pan: clamp(pan, -58, 58), tilt: clamp(tilt, 30, MAX_TILT) }
}

/**
 * The pose for a picture position. Between two stops the ball turns from one
 * subject to the other. Arriving at the first feature of a group it reads the
 * new headline on the way to the phone.
 */
export function poseAt(position: number, stops: readonly Stop[], look: (subject: Subject) => { pan: number; tilt: number }): Pose {
  const i = Math.min(stops.length - 1, Math.max(0, Math.floor(position)))
  const j = Math.min(stops.length - 1, i + 1)
  const t = position - i
  const a = rest(stops[i])
  const b = rest(stops[j])
  const from = look(a.subject)
  const to = look(b.subject)
  const next = stops[j]
  let pan: number
  let tilt: number
  if (next.kind === 'feature' && next.first && stops[i].kind === 'group') {
    const via = look('copy')
    const first = smooth(t / 0.5)
    const second = smooth((t - 0.5) / 0.5)
    pan = mix(mix(from.pan, via.pan, first), to.pan, second)
    tilt = mix(mix(from.tilt, via.tilt, first), to.tilt, second)
  } else {
    const turn = smooth(t)
    pan = mix(from.pan, to.pan, turn)
    tilt = mix(from.tilt, to.tilt, turn)
  }
  return { pan, tilt, ir: mix(a.ir, b.ir, smooth((t - 0.15) / 0.6)), zoom: mix(a.zoom, b.zoom, smooth(t)) }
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
    const apply = () => {
      const frame = host.getBoundingClientRect()
      const lens = { x: frame.left + frame.width / 2, y: frame.top + frame.height * 0.36 }
      const depth = Math.max(240, innerHeight * 0.5)
      const visitor = { pan: pointer.current.x * 9, tilt: MAX_TILT - Math.max(0, pointer.current.y) * 7 }
      const look = (subject: Subject) => {
        if (subject === 'visitor') return wanted.current ? aimAt(lens, wanted.current, depth) : visitor
        const to = subject === 'phone' ? centre(stage.querySelector('[data-phone] .cal-display'))
          : subject === 'copy' ? centre(stage.querySelector('[data-stop][data-near] [data-aim]'))
          : wanted.current ?? centre(stage.querySelector('[data-wall]'))
        return to ? aimAt(lens, to, depth) : visitor
      }
      const pose = poseAt(position.current, stops, look)
      stage.style.setProperty('--lit', pose.ir.toFixed(3))
      stage.style.setProperty('--pan', pose.pan.toFixed(2))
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
      import('./scene').then(({ createCameraScene }) => createCameraScene(canvas.current!, lose)).then(made => {
        if (cancelled) return made.dispose()
        scene.current = made
        made.aim(poseAt(position.current, stops, () => ({ pan: 0, tilt: MAX_TILT })), true)
        apply()
        setLive(true)
      }).catch(() => { /* The poster is the fallback. */ })
    }
    // Let the copy and the phone paint and settle before fetching the 3D chunk.
    const idle = 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300)
    return () => {
      cancelled = true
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
  const shown = state.subject === 'visitor' ? (state.ir ? 'night' : 'visitor') : 'phone'
  return <div className="w-rig" ref={box} data-live={live} data-size={state.zoom > 1.3 ? 'hero' : state.zoom > 1.1 ? 'large' : 'rest'} aria-hidden="true">
    {(Object.keys(POSTERS) as (keyof typeof POSTERS)[]).map(key =>
      <img key={key} src={POSTERS[key]} alt="" data-shown={key === shown} decoding="async" draggable={false} />)}
    <canvas ref={canvas} />
  </div>
}
