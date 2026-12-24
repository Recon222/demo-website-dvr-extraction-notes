import type { Stop } from './catalog'

/**
 * The 3D layer is a pure function of one number: the scroll position in
 * "stops". Everything here maps that number to where the viewer stands
 * relative to the lens, so the page reads the same forwards, backwards and
 * at any speed. The lens itself never turns: it stays aimed at the phone and
 * the viewer moves around and through it.
 */

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
export const ramp = (n: number, lo: number, hi: number) => {
  const v = clamp((n - lo) / (hi - lo))
  return v * v * (3 - 2 * v)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Scroll distance to the next stop, in viewport heights. At 24 features in
 * five groups the whole page is 18 viewports, and the first feature is 1.5
 * viewports from the top.
 */
const TRAVEL = { handoff: 1.1, opener: 0.4, step: 0.6, close: 1.1 }

export type Plan = { at: number[]; total: number }

export function plan(stops: Stop[]): Plan {
  const at = [0]
  for (let i = 1; i < stops.length; i++) {
    const gap = i === 1 ? TRAVEL.handoff
      : stops[i].kind === 'close' ? TRAVEL.close
      : stops[i - 1].kind === 'group' ? TRAVEL.opener
      : TRAVEL.step
    at.push(at[i - 1] + gap)
  }
  return { at, total: at[at.length - 1] }
}

export type Place = { index: number; fraction: number }

/** The segment a position falls in, and how far through it the scroll is. */
export function locate({ at }: Plan, position: number): Place {
  const last = at.length - 1
  const p = clamp(position, 0, at[last])
  let index = 0
  while (index < last - 1 && p >= at[index + 1]) index++
  return { index, fraction: clamp((p - at[index]) / (at[index + 1] - at[index])) }
}

/** The stop that owns the phone, the narration and `aria-current`. In the handoff the clip changes while the phone is out of focus. */
export function activeStop(stops: Stop[], { index, fraction }: Place) {
  return fraction < (index === 0 ? 0.6 : 0.5) ? index : index + 1
}

/**
 * The stop whose copy is in focus, or none while a move owns the frame. The
 * landing copy leaves early and the first opener arrives late, and the
 * reverse at the close, so no type sits on top of the lens in motion.
 */
export function copyStop(stops: Stop[], { index, fraction }: Place): number | null {
  if (index === 0) return fraction < 0.1 ? 0 : fraction > 0.82 ? 1 : null
  if (stops[index + 1]?.kind === 'close') return fraction < 0.2 ? index : fraction > 0.72 ? index + 1 : null
  return fraction < 0.5 ? index : index + 1
}

/** Stations along the lens axis, in lens units from the iris plane. Positive is toward the subject. */
export const LENS = {
  /** Behind the mount, far enough that the whole lens is in frame. */
  back: -7.5,
  /** Just outside the rear element. */
  mount: -1.4,
  /** Past the front rim: the lens is wholly behind the viewer. */
  out: 2.3,
  /** One feature turns the focus ring this far, in radians. */
  notch: 0.14,
  /** One group turns the zoom ring this far. */
  detent: 0.42,
}

export type Optics = {
  /** 0 over the lens's shoulder, 1 on its axis behind the mount. */
  axis: number
  /** Viewer position along the lens axis. */
  camera: number
  /** 0 wide open, 1 stopped down. */
  iris: number
  /** 0 out of shot, 1 the focus ring lying along the bottom edge as the tour's index. */
  ring: number
  /** 0 beside the ring, 1 in front of the lens looking at its face. */
  face: number
  /** Ring rotations in radians. */
  zoom: number
  focus: number
  /** The phone seen small and inverted in the rear element, 0 to 1. */
  miniature: number
  /** Blur on the phone, in px at a 1000 px tall viewport. */
  defocus: number
  /** 0 phone in its landing place, 1 in its tour place. */
  tour: number
}

/** Position as a fractional stop index, which is what the engraved scale counts in. */
export const scaleIndex = ({ index, fraction }: Place) => index + ramp(fraction, 0.08, 0.92)

/**
 * Three moves exist. The handoff: onto the axis, in through the rear element,
 * forward through the iris and out of the front toward the phone. The tour:
 * the viewer rests beside the focus ring, which turns one notch per feature
 * while the zoom ring turns one detent per group. The close: the viewer walks
 * round to the face of the lens.
 */
export function optics(stops: Stop[], scheme: Plan, position: number): Optics {
  const place = locate(scheme, position)
  const { index, fraction: f } = place
  const from = stops[index]
  const to = stops[index + 1]
  const group = (stop: Stop) => 'groupIndex' in stop ? stop.groupIndex : -1
  const last = Math.max(...stops.map(group))
  const zoomAt = (stop: Stop) => (stop.kind === 'close' ? last : Math.max(0, group(stop))) * LENS.detent
  const zoom = lerp(zoomAt(from), zoomAt(to), ramp(f, 0.12, 0.88))
  const focus = -(scaleIndex(place) - 1) * LENS.notch

  if (from.kind === 'hero') {
    const camera = lerp(LENS.back, LENS.out, ramp(f, 0.24, 0.8))
    const inside = ramp(camera, LENS.mount - 3, LENS.mount + 0.3) * (1 - ramp(camera, 0.3, LENS.out - 0.1))
    return {
      axis: ramp(f, 0, 0.3),
      camera,
      // Stopped down ahead of the viewer, open in time to pass between the blades.
      iris: lerp(0.3, 0.9, ramp(f, 0.05, 0.4)) * (1 - ramp(camera, -1.7, -0.28)),
      ring: ramp(f, 0.8, 1),
      face: 0,
      zoom, focus: 0,
      miniature: 1 - ramp(camera, LENS.mount - 2.2, LENS.mount - 0.2),
      defocus: inside * 16,
      tour: ramp(f, 0.1, 0.55),
    }
  }
  const rest = { axis: 1, camera: LENS.out, iris: 0, ring: 1, face: 0, zoom, focus, miniature: 0, defocus: 0, tour: 1 }
  if (to.kind === 'close') return { ...rest, face: ramp(f, 0.1, 0.86), tour: 1 - ramp(f, 0.3, 0.8) }
  return rest
}
