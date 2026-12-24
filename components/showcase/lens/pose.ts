import type { LensState, Stop, StopKind } from '../timeline'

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
 * The order the camera goes together in, dealt to the acts in turn. Each act
 * opens with a part that can be seen from the front, where the tour is watched
 * from: the body, the focus ring, the iris unit, the ring of LEDs, the
 * sunshield. A part the list does not name is fitted last.
 */
const ASSEMBLY = [
  'housing', 'sensor_board', 'main_board', 'ir_cut',
  'focus_barrel', 'cs_ring', 'rear_group',
  'iris_unit', 'zoom_barrel', 'front_group',
  'ir_board', 'front_ring', 'front_bezel',
  'sunshield', 'rear_cap', 'bracket',
]

/** Parts that turn as they seat, like a thread taking up. Boards, the body and the bracket slide. */
const THREADED = new Set(['front_ring', 'front_group', 'zoom_barrel', 'iris_unit', 'focus_barrel', 'rear_group', 'cs_ring', 'front_bezel'])
/** The two rings an installer turns. They click round one detent per stop of the tour. */
const DIALS: Record<string, number> = { zoom_barrel: 1, focus_barrel: -1 }
const DETENT = (Math.PI * 2) / 24
/** Scales the manifest's suggested gaps to the page. */
const REACH = 0.92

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
  /** Distance along the axis from the assembled position: positive toward the scene, negative behind the image plane. */
  offset: number
  /** 0 when the part is in line with the camera, 1 when it is waiting off to the side of the stage. */
  aside: number
  turn: number
  seated: number
}

/**
 * Where every part is for a given state.
 *
 * Laid apart, each part has a slot on the axis: the parts in front of the
 * image plane run out toward the scene, the ones behind it run back, each
 * standing off from its neighbour by a gap. `spread` scales the slots. A part
 * travels from its slot to its assembled position as it seats, on its own.
 *
 * `aside` is for the tour, where the camera is watched end-on and parts in
 * their slots would hide what has been built: a part that has not seated waits
 * off to the side and slides in when its turn comes.
 */
export function partPoses(parts: Part[], acts: number, state: LensState, spread: number, aside = 0, intro = 1): PartPose[] {
  const dealt = dealParts(parts, acts)
  const scale = dealt.length / Math.max(1, acts)
  // How much of a group is home at a stop. An act's opener brings in its first
  // part, each chapter brings in whole parts, and its last chapter the last one,
  // so a stop never holds a part half-way.
  const homeAt = (stop: Stop, group: number, size: number) => {
    if (stop.kind === 'hero') return 0
    if (stop.kind === 'close') return size
    const at = stop.act * scale
    if (group < Math.floor(at)) return size
    if (group > Math.floor(at)) return 0
    return stop.steps ? 1 + Math.round(((size - 1) * stop.step) / stop.steps) : size
  }
  const seated = new Map<string, number>()
  dealt.forEach((group, g) => {
    const from = homeAt(state.stops[0], g, group.length), to = homeAt(state.stops[1], g, group.length)
    group.forEach((part, k) => {
      const a = k < from ? 1 : 0, b = k < to ? 1 : 0
      seated.set(part.name, a + (b - a) * smooth(state.travel))
    })
  })
  const poses: PartPose[] = []
  const chain = (members: Part[], direction: 1 | -1, gapOf: (index: number) => number) => {
    let slot = 0
    members.forEach((part, index) => {
      const s = seated.get(part.name) ?? 1
      slot += gapOf(index) * REACH
      poses.push({
        name: part.name,
        offset: slot * (1 - s) * spread * intro * direction,
        aside: (1 - s) * aside,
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
  /** 1 where unseated parts wait off to the side of the stage, 0 where they lie on the axis. */
  aside: number
  /** 0 hides the lens, 1 shows it at full strength. */
  light: number
}

export type RigSet = Record<StopKind, RigPose>

export const DESKTOP: RigSet = {
  hero: { x: 0, y: 0.05, fall: 21, lean: 32, size: 0.56, roll: 0, spread: 1, aside: 0, light: 1 },
  act: { x: 0, y: 0, fall: 22, lean: 86, size: 1.72, roll: 0, spread: 0.3, aside: 1, light: 1 },
  chapter: { x: 0, y: 0, fall: 22, lean: 90, size: 1.84, roll: 0, spread: 0.3, aside: 1, light: 0.92 },
  // The bookend: the landing's own diagonal, aimed into the phone, with the camera whole and clear of the handset.
  close: { x: -1.42, y: 0.28, fall: 21, lean: 32, size: 0.66, roll: 0, spread: 0, aside: 0, light: 1 },
}

// On a narrow screen the stack is seen more nearly end-on, so the camera's face
// and the run of parts behind it fit in the column beside the phone.
export const MOBILE: RigSet = {
  hero: { x: -0.1, y: 0.02, fall: 42, lean: 56, size: 0.66, roll: 0, spread: 0.62, aside: 0, light: 1 },
  act: { x: 0, y: 0, fall: 42, lean: 87, size: 1.6, roll: 0, spread: 0.12, aside: 1, light: 1 },
  chapter: { x: 0, y: 0, fall: 42, lean: 90, size: 1.76, roll: 0, spread: 0.05, aside: 1, light: 0.92 },
  close: { x: -0.86, y: 0.26, fall: 42, lean: 50, size: 0.74, roll: 0, spread: 0, aside: 0, light: 1 },
}

export function rigAt(set: RigSet, state: LensState): RigPose {
  const a = set[state.from], b = set[state.to], m = state.mix
  const mixed = {} as RigPose
  for (const key of Object.keys(a) as (keyof RigPose)[]) mixed[key] = a[key] + (b[key] - a[key]) * m
  return mixed
}
