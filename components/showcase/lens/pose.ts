import type { LensState, StopKind } from '../timeline'

/** One entry of `public/showcase/lens/parts.json`, written by the Blender script. */
export type Part = {
  name: string
  label: string
  /** 1 is the part nearest the scene; the highest order is the far rear of the camera. */
  order: number
  /** Which side of the image plane the part is on. The phone stands at the image plane. */
  side?: 'front' | 'rear'
  assembledZ: number
  length: number
  radius: number
  explodeGap: number
}

/**
 * The order the camera goes together in: the boards on either side of the
 * image plane, the lens from its mount outward, then the IR board, the body
 * over all of it, the front, the back, the sunshield and the bracket. A part
 * the list does not name is fitted last.
 */
const ASSEMBLY = [
  'sensor_board', 'main_board', 'ir_cut', 'cs_ring', 'rear_group', 'focus_barrel', 'iris_unit', 'zoom_barrel',
  'front_group', 'front_ring', 'ir_board', 'housing', 'front_bezel', 'rear_cap', 'sunshield', 'bracket',
]

/** Parts that turn as they seat, like a thread taking up. Boards, the body and the bracket slide. */
const THREADED = new Set(['front_ring', 'front_group', 'zoom_barrel', 'iris_unit', 'focus_barrel', 'rear_group', 'cs_ring', 'front_bezel'])
/** The two rings an installer turns. They click round one detent per stop of the tour. */
const DIALS: Record<string, number> = { zoom_barrel: 1, focus_barrel: -1 }
const DETENT = (Math.PI * 2) / 24
/** Scales the manifest's suggested gaps to the page. */
const REACH = 0.8

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (value: number) => {
  const v = clamp(value)
  return v * v * (3 - 2 * v)
}

/**
 * Deal the parts to the acts in assembly order: the first act fits the first
 * parts, the last act the last. Works for any number of acts, including more
 * acts than parts.
 */
export function dealParts(parts: Part[], acts: number): Part[][] {
  const rank = (part: Part) => {
    const at = ASSEMBLY.indexOf(part.name)
    return at < 0 ? ASSEMBLY.length + part.order : at
  }
  const sequence = [...parts].sort((a, b) => rank(a) - rank(b))
  const groups = Math.max(1, Math.min(acts, sequence.length))
  const dealt: Part[][] = Array.from({ length: groups }, () => [])
  sequence.forEach((part, i) => dealt[Math.floor((i * groups) / sequence.length)].push(part))
  return dealt
}

export type PartPose = {
  name: string
  /** Distance pushed along the axis from the assembled position: positive toward the scene, negative behind the image plane. */
  offset: number
  turn: number
  seated: number
}

/**
 * Where every part sits for a given state. A part that has not seated stands
 * off from its neighbour on the image-plane side by a gap, scaled by `spread`,
 * and everything beyond it rides along. Seating a part closes its own gap. The
 * two chains, in front of the image plane and behind it, run in opposite
 * directions away from the phone.
 */
export function partPoses(parts: Part[], acts: number, state: LensState, spread: number, intro = 1): PartPose[] {
  const dealt = dealParts(parts, acts)
  const built = (state.built * dealt.length) / Math.max(1, acts)
  const seated = new Map<string, number>()
  dealt.forEach((group, g) => group.forEach((part, k) => {
    // Parts of one act seat one after another, overlapping slightly.
    const local = clamp(built - g)
    const window = group.length > 1 ? 0.6 : 1
    const start = group.length > 1 ? (k / (group.length - 1)) * (1 - window) : 0
    seated.set(part.name, smooth((local - start) / window))
  }))
  const poses: PartPose[] = []
  const chain = (members: Part[], direction: 1 | -1, gapOf: (index: number) => number) => {
    let offset = 0
    members.forEach((part, index) => {
      const s = seated.get(part.name) ?? 1
      offset += gapOf(index) * REACH * (1 - s) * spread * intro
      poses.push({
        name: part.name,
        offset: offset * direction,
        turn: (THREADED.has(part.name) ? (1 - s) * (index % 2 ? -1 : 1) * 1.1 : 0) + (DIALS[part.name] ?? 0) * state.dial * DETENT,
        seated: s,
      })
    })
  }
  // In front of the image plane, from the sensor outward. A front part's own gap
  // is the space in front of it, so the space behind it is its rear neighbour's.
  const front = parts.filter(part => part.side !== 'rear').sort((a, b) => b.order - a.order)
  chain(front, 1, index => (index ? front[index - 1].explodeGap : front[0].explodeGap * 0.5))
  // Behind the image plane, from the main board back. A rear part's gap is the space in front of it.
  const rear = parts.filter(part => part.side === 'rear').sort((a, b) => a.order - b.order)
  chain(rear, -1, index => rear[index].explodeGap)
  return poses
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
  /** Body diameter as a fraction of the phone's width. */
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
  close: { x: 0, y: 0.03, fall: 21, lean: 34, size: 1.1, roll: -24, spread: 0, light: 1 },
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
