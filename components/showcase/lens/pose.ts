import type { LensState, StopKind } from '../timeline'

/** One entry of `public/showcase/lens/parts.json`, written by the Blender script. */
export type Part = {
  name: string
  label: string
  /** 1 is the part nearest the scene; the highest order sits on the sensor. */
  order: number
  assembledZ: number
  length: number
  radius: number
  explodeGap: number
}

/** Parts that turn as they seat, like a thread taking up. Boards and the filter frame slide. */
const THREADED = new Set(['front_ring', 'front_group', 'zoom_barrel', 'iris_unit', 'focus_barrel', 'rear_group', 'cs_ring'])
/** The two rings an installer turns. They click round one detent per stop of the tour. */
const DIALS: Record<string, number> = { zoom_barrel: 1, focus_barrel: -1 }
const DETENT = (Math.PI * 2) / 24
/**
 * The manifest suggests a modest gap in front of each part. The page pulls the
 * parts further apart than a bench photograph would, so each one reads on its own.
 */
const REACH = 0.8

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (value: number) => {
  const v = clamp(value)
  return v * v * (3 - 2 * v)
}

/**
 * Deal the parts to the acts from the sensor outward: the first act owns the
 * parts nearest the phone, the last act owns the front of the lens. Works for
 * any number of acts, including more acts than parts.
 */
export function dealParts(parts: Part[], acts: number): Part[][] {
  const rearFirst = [...parts].sort((a, b) => b.order - a.order)
  const groups = Math.max(1, Math.min(acts, rearFirst.length))
  const dealt: Part[][] = Array.from({ length: groups }, () => [])
  rearFirst.forEach((part, i) => dealt[Math.floor((i * groups) / rearFirst.length)].push(part))
  return dealt
}

export type PartPose = { name: string; /** Distance pushed out along the axis, toward the scene. */ offset: number; turn: number; seated: number }

/**
 * Where every part sits for a given lens state. A part that has not seated
 * stands off from its neighbour by its gap, scaled by `spread`, and everything
 * in front of it rides along. Seating a part closes its own gap, so the stack
 * shortens from the phone end as the tour proceeds.
 */
export function partPoses(parts: Part[], acts: number, state: LensState, spread: number, intro = 1): PartPose[] {
  const dealt = dealParts(parts, acts)
  const built = (state.built * dealt.length) / Math.max(1, acts)
  let offset = 0
  let index = 0
  // A part's own gap is the space in front of it, so the space behind a part is
  // its rear neighbour's gap. The sensor board stands off the image plane a little.
  let behind = dealt[0][0].explodeGap * 0.5
  return dealt.flatMap((group, g) => group.map((part, k) => {
    // Parts of one act seat one after another, overlapping slightly.
    const local = clamp(built - g)
    const window = group.length > 1 ? 0.6 : 1
    const start = group.length > 1 ? (k / (group.length - 1)) * (1 - window) : 0
    const seated = smooth((local - start) / window)
    offset += behind * REACH * (1 - seated) * spread * intro
    behind = part.explodeGap
    const side = index++ % 2 ? -1 : 1
    return {
      name: part.name,
      offset,
      turn: (THREADED.has(part.name) ? (1 - seated) * side * 1.1 : 0) + (DIALS[part.name] ?? 0) * state.dial * DETENT,
      seated,
    }
  }))
}

/**
 * How the whole lens is held in the frame at each kind of stop, in screen
 * terms relative to the phone, so one description serves every viewport. The
 * axis always ends at the image plane, and the image plane is always the
 * phone: on the landing stop the lens lies apart on a diagonal that runs out of
 * the phone toward the visitor; in the tour it has swung onto the phone's own
 * axis and is seen end-on, as rings around the screen.
 */
export type RigPose = {
  /** Where the image plane sits, as fractions of the phone's width and height from its centre. */
  x: number
  y: number
  /** Direction the axis runs on screen, degrees below the horizontal, pointing left. */
  fall: number
  /** How far the axis leans out of the screen toward the visitor, degrees. 90 is end-on. */
  lean: number
  /** Barrel diameter as a fraction of the phone's width. */
  size: number
  /** Rotation about the axis, degrees. Keeps the lock levers and the iris motor in view. */
  roll: number
  /** How far apart the unseated parts stand, 0 to 1. */
  spread: number
  /** 0 hides the lens, 1 shows it at full strength. */
  light: number
}

export type RigSet = Record<StopKind, RigPose>

export const DESKTOP: RigSet = {
  hero: { x: 0, y: 0.03, fall: 21, lean: 34, size: 0.96, roll: -24, spread: 1, light: 1 },
  act: { x: 0.1, y: 0, fall: 23, lean: 86, size: 1.62, roll: -70, spread: 0.3, light: 1 },
  chapter: { x: 0, y: 0, fall: 23, lean: 90, size: 2.2, roll: -90, spread: 0.14, light: 0.9 },
  // The bookend: the landing's own diagonal, aimed into the phone, with the lens whole.
  close: { x: 0, y: 0.03, fall: 23, lean: 34, size: 1.1, roll: -24, spread: 0, light: 1 },
}

export const MOBILE: RigSet = {
  hero: { x: 0, y: 0.04, fall: 30, lean: 34, size: 0.84, roll: -24, spread: 0.7, light: 1 },
  act: { x: 0, y: 0, fall: 30, lean: 84, size: 1.7, roll: -70, spread: 0.24, light: 1 },
  chapter: { x: 0, y: 0, fall: 30, lean: 90, size: 2.1, roll: -90, spread: 0.12, light: 0.9 },
  close: { x: 0, y: 0.04, fall: 30, lean: 32, size: 1.0, roll: -24, spread: 0, light: 1 },
}

export function rigAt(set: RigSet, state: LensState): RigPose {
  const a = set[state.from], b = set[state.to], m = state.mix
  const mixed = {} as RigPose
  for (const key of Object.keys(a) as (keyof RigPose)[]) mixed[key] = a[key] + (b[key] - a[key]) * m
  return mixed
}
