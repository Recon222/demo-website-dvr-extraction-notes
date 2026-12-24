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
 * The order the camera goes together in, dealt to the acts in turn. The tour
 * is watched from the front with the phone over the bore, so what goes inside
 * is hidden the moment it seats. The outside therefore goes on first, one
 * recognisable piece at each act's opener: the body with its ring of LEDs,
 * the black face, the sunshield, the bracket, the rear cap and its lead. The
 * inner parts follow within each act as the quieter events. A part the list
 * does not name is fitted last.
 */
const ASSEMBLY = [
  'housing', 'ir_board', 'sensor_board', 'main_board',
  'front_bezel', 'ir_cut', 'cs_ring',
  'sunshield', 'rear_group', 'focus_barrel',
  'bracket', 'iris_unit', 'zoom_barrel',
  'rear_cap', 'front_group', 'front_ring',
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
export function partPoses(parts: Part[], acts: number, state: LensState, spread: number, aside = 0, intro = 1, rearAside = aside): PartPose[] {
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
    // The very first opener brings in two: the body and the ring of LEDs that makes it a camera.
    const first = Math.min(size, group === 0 ? 2 : 1)
    return stop.steps ? first + Math.round(((size - first) * stop.step) / stop.steps) : size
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
  const chain = (members: Part[], direction: 1 | -1, gapOf: (index: number) => number, away = aside) => {
    let slot = 0
    members.forEach((part, index) => {
      const s = seated.get(part.name) ?? 1
      slot += gapOf(index) * REACH
      poses.push({
        name: part.name,
        offset: slot * (1 - s) * spread * intro * direction,
        aside: (1 - s) * away,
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
  // Laid out behind the phone they would only show as scraps round its edges, so
  // wherever the camera lies apart the rear parts wait off the stage instead.
  chain(rear, -1, index => rear[index].explodeGap, rearAside)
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
  /** The same, for the parts behind the image plane. */
  rearAside: number
  /** 0 hides the lens, 1 shows it at full strength. */
  light: number
}

export type RigSet = Record<StopKind, RigPose>

export const DESKTOP: RigSet = {
  hero: { x: 0, y: 0.05, fall: 21, lean: 32, size: 0.56, roll: 0, spread: 1, aside: 0, rearAside: 1, light: 1 },
  act: { x: 0, y: 0, fall: 22, lean: 86, size: 1.72, roll: 0, spread: 0.3, aside: 1, rearAside: 1, light: 1 },
  chapter: { x: 0, y: 0, fall: 22, lean: 90, size: 1.84, roll: 0, spread: 0.3, aside: 1, rearAside: 1, light: 0.92 },
  // The bookend: the landing's own diagonal, aimed into the phone, with the camera whole and clear of the handset.
  close: { x: -1.42, y: 0.28, fall: 21, lean: 32, size: 0.66, roll: 0, spread: 0, aside: 0, rearAside: 0, light: 1 },
}

// On a narrow screen the stack is seen more nearly end-on, so the camera's face
// and the run of parts behind it fit in the column beside the phone.
export const MOBILE: RigSet = {
  hero: { x: -0.1, y: 0.02, fall: 42, lean: 56, size: 0.66, roll: 0, spread: 0.62, aside: 0, rearAside: 1, light: 1 },
  act: { x: 0, y: 0, fall: 42, lean: 87, size: 1.6, roll: 0, spread: 0.12, aside: 1, rearAside: 1, light: 1 },
  chapter: { x: 0, y: 0, fall: 42, lean: 90, size: 1.76, roll: 0, spread: 0.05, aside: 1, rearAside: 1, light: 0.92 },
  close: { x: -0.86, y: 0.26, fall: 42, lean: 50, size: 0.74, roll: 0, spread: 0, aside: 0, rearAside: 0, light: 1 },
}

/**
 * In the tour the camera faces the visitor with its face held on the phone,
 * and is turned a little differently in each act, the way a product is turned
 * to show another side. The body trails away behind the face, always to the
 * right, off the stage, never toward the copy: `fall` near 0 points the front
 * of the camera left, so the rest of it goes right.
 */
const VIEWS = [
  { fall: 20, lean: 80 },
  { fall: -28, lean: 78 },
  { fall: 48, lean: 80 },
  { fall: -8, lean: 76 },
  { fall: 12, lean: 85 },
]

function poseAt(set: RigSet, stop: Stop): RigPose {
  const base = set[stop.kind]
  if (stop.kind !== 'act' && stop.kind !== 'chapter') return base
  const view = VIEWS[stop.act % VIEWS.length]
  return { ...base, fall: view.fall, lean: stop.kind === 'act' ? view.lean - 4 : view.lean }
}

export function rigAt(set: RigSet, state: LensState): RigPose {
  const a = poseAt(set, state.stops[0]), b = poseAt(set, state.stops[1]), m = state.mix
  const mixed = {} as RigPose
  for (const key of Object.keys(a) as (keyof RigPose)[]) mixed[key] = a[key] + (b[key] - a[key]) * m
  return mixed
}
