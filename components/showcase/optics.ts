import type { Stop } from './catalog'

/**
 * The 3D layer is a pure function of one number: the scroll position in
 * "stops". Everything here maps that number to where the viewer stands
 * relative to the camera, so the page reads the same forwards, backwards and
 * at any speed. The dome is never panned and never taken apart: the viewer
 * moves around it and through its glass.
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
  return fraction < (index === 0 ? 0.76 : 0.5) ? index : index + 1
}

/**
 * The stop whose copy is in focus, or none while a move owns the frame. The
 * landing copy leaves early and the first opener arrives late, and the
 * reverse at the close, so no type sits on top of the lens in motion.
 */
export function copyStop(stops: Stop[], { index, fraction }: Place): number | null {
  if (index === 0) return fraction < 0.06 ? 0 : fraction > 0.86 ? 1 : null
  if (stops[index + 1]?.kind === 'close') return fraction < 0.2 ? index : fraction > 0.72 ? index + 1 : null
  return fraction < 0.5 ? index : index + 1
}

/** Stations along the lens axis, in lens units from the iris plane. Positive is in front of the lens. */
export const LENS = {
  /** In front of the dome, far enough that the whole camera is in frame. */
  far: 30,
  /** Where the lens axis leaves the bubble. */
  bubble: 3.05,
  /** Inside the barrel, behind the iris, in the dark. */
  dark: -0.95,
  /** One feature turns the focus ring this far, in radians. */
  notch: 0.14,
  /** One group turns the zoom ring this far. */
  detent: 0.42,
}

export type Optics = {
  /** 0 the landing three-quarter view, 1 on the lens axis in front of the dome. */
  axis: number
  /** Viewer position along the lens axis. */
  camera: number
  /** 0 wide open, 1 stopped down. */
  iris: number
  /** Glow of the infrared LEDs, 0 to 1. */
  ir: number
  /** 0 out of shot, 1 beside the module's focus ring, which is the tour's index. */
  ring: number
  /** 0 beside the ring, 1 in front of the dome looking into it. */
  face: number
  /** Ring rotations in radians. */
  zoom: number
  focus: number
  /** The phone's reflection in the bubble, 0 to 1. */
  reflection: number
  /** The phone's picture held in the lens's front element, 0 to 1. It is the frame this concept is known by. */
  eye: number
  /** How much of the phone itself is in view. It is out while the dome is in front of it. */
  phone: number
  /** 1 while the viewer is inside the bubble beside the ring, where the frame falls off into the dark. */
  macro: number
  /** Light inside the frame: it falls away as the viewer passes the iris into the barrel. */
  lit: number
  /** Opacity of the 3D layer. It clears once the viewer is in the dark of the barrel, and the phone is what is left. */
  shade: number
  /** Blur on the phone, in px at a 1000 px tall viewport. */
  defocus: number
  /** 0 phone in its landing place, 1 in its tour place. */
  tour: number
}

/** Position as a fractional stop index, which is what the engraved scale counts in. */
export const scaleIndex = ({ index, fraction }: Place) => index + ramp(fraction, 0.08, 0.92)

/**
 * Three moves exist. The handoff: onto the lens axis, through the bubble,
 * between the LEDs, into the front element and through the iris into the
 * dark, where the picture resolves and it is the phone. The tour: the viewer
 * rests inside the bubble beside the module's focus ring, which turns one
 * notch per feature while the zoom ring turns one detent per group. The
 * close: the viewer steps back out to face the dome.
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
    // The push eases in from far away and keeps its pace through the glass.
    const travel = ramp(f, 0.2, 0.72)
    const camera = lerp(LENS.far, LENS.dark, Math.pow(travel, 0.8))
    // The phone starts to come up while the last of the barrel is still fading, so no frame is empty.
    const resolved = ramp(f, 0.66, 0.84)
    return {
      // The copy has gone before the dome starts across the frame.
      axis: ramp(f, 0.08, 0.34),
      camera,
      // Stopped down ahead of the viewer, open in time to pass between the blades.
      iris: 0.88 * ramp(camera, 0.3, 2.4) * ramp(f, 0.08, 0.34) + 0.25 * (1 - ramp(f, 0.08, 0.34)),
      ir: 0.3 + 0.45 * ramp(f, 0.1, 0.45) * (1 - ramp(f, 0.74, 0.87)),
      ring: ramp(f, 0.88, 1),
      face: 0,
      zoom, focus: 0,
      reflection: 1 - ramp(f, 0.04, 0.2),
      eye: ramp(f, 0.14, 0.32) * ramp(camera, 1.5, 4.2),
      phone: 1 - ramp(f, 0.08, 0.2) * (1 - resolved),
      macro: f >= 0.88 ? 1 : 0,
      lit: f >= 0.88 ? 1 : 0.12 + 0.88 * ramp(camera, -0.6, 1.1),
      // The layer stays clear until the lens has changed pose behind it.
      shade: f < 0.88 ? 1 - resolved : 1,
      defocus: (1 - ramp(f, 0.76, 0.9)) * ramp(f, 0.08, 0.2) * 18,
      tour: ramp(f, 0.1, 0.55),
    }
  }
  const rest = { axis: 1, camera: LENS.dark, iris: 0, ir: 0.3, ring: 1, face: 0, zoom, focus, reflection: 0, eye: 0, phone: 1, macro: 1, lit: 1, shade: 1, defocus: 0, tour: 1 }
  if (to.kind === 'close') {
    const face = ramp(f, 0.1, 0.86)
    return { ...rest, face, macro: 1 - face, ir: 0.3 + 0.3 * face, iris: 0.25 * face, eye: ramp(f, 0.6, 0.95), tour: 1 - ramp(f, 0.3, 0.8) }
  }
  return rest
}
