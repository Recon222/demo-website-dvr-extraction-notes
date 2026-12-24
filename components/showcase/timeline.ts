import type { Act } from './catalog'

/**
 * The page is one recording. Its length is measured in viewport heights and
 * built from the catalog: a landing stop, then for every act an opener followed
 * by its chapters, then the closing stop. Each stop has a hold (the stretch of
 * scroll where it is the one being read) and is joined to the next by a transit.
 *
 * Two things read this timeline differently. The lens is scrubbed: its state is
 * a continuous function of the scroll offset. Copy and screens are triggered:
 * they change when the stop being read changes and then finish on their own, so
 * wherever the visitor stops, the words on screen are at rest.
 */
export type StopKind = 'hero' | 'act' | 'chapter' | 'close'

export type Stop = {
  kind: StopKind
  /** Anchor id: `/#<id>` lands on this stop. */
  id: string
  /** Index of the act this stop belongs to, -1 for the landing stop. */
  act: number
  /** Index among all chapters, -1 unless kind is 'chapter'. */
  chapter: number
  /** Place within its act: 0 for the opener, then 1 to n for the chapters. */
  step: number
  /** Chapters in this stop's act. */
  steps: number
  /** Where the hold starts and ends, in viewport heights from the top. */
  from: number
  to: number
}

export type Timeline = {
  stops: Stop[]
  /** Total scroll length in viewport heights (the stage itself adds one more). */
  length: number
  acts: number
  chapters: number
  /** First and last scroll offsets of the tour, for the playback rail. */
  tour: [number, number]
}

/** Scroll lengths in viewport heights. At 24 chapters in 5 acts the page is about 15 screens. */
export const PACE = {
  heroHold: 0.1,
  handoff: 0.76,
  actHold: 0.24,
  chapterHold: 0.2,
  transit: 0.24,
  closing: 0.9,
  closeHold: 0.15,
}

export function buildTimeline(acts: Act[]): Timeline {
  const stops: Stop[] = []
  let at = 0
  let chapter = 0
  const push = (kind: StopKind, id: string, act: number, hold: number, step = 0, steps = 0, index = -1) => {
    stops.push({ kind, id, act, chapter: index, step, steps, from: at, to: at + hold })
    at += hold
  }
  push('hero', 'start', -1, PACE.heroHold)
  acts.forEach((act, a) => {
    at += a === 0 ? PACE.handoff : PACE.transit
    push('act', act.slug, a, PACE.actHold, 0, act.chapters.length)
    act.chapters.forEach((item, c) => {
      at += PACE.transit
      push('chapter', item.slug, a, PACE.chapterHold, c + 1, act.chapters.length, chapter++)
    })
  })
  at += PACE.closing
  push('close', 'try-dvren', acts.length - 1, PACE.closeHold)
  const first = stops[1], last = stops[stops.length - 2]
  return { stops, length: at, acts: acts.length, chapters: chapter, tour: [first.from, last.to] }
}

export type Position = {
  /** The stop being held, or the one being left during a transit. */
  index: number
  /** 0 while holding. During a transit, how far along it is, 0 to 1. */
  t: number
  /** The nearer stop: what the rail and the address bar point at. */
  active: number
  /**
   * The stop whose copy is on screen, or -1 in the middle of the two long
   * transits (into the tour and into the closing), where the stage belongs to
   * the lens and no copy is shown.
   */
  reading: number
}

const isLong = (timeline: Timeline, index: number) => {
  const next = timeline.stops[index + 1]
  return !!next && next.from - timeline.stops[index].to > 0.6
}

export function locate(timeline: Timeline, offset: number): Position {
  const { stops } = timeline
  const last = stops.length - 1
  if (offset <= stops[0].from) return { index: 0, t: 0, active: 0, reading: 0 }
  if (offset >= stops[last].from) return { index: last, t: 0, active: last, reading: last }
  let index = 0
  while (index < last && stops[index + 1].from <= offset) index++
  const stop = stops[index]
  if (offset <= stop.to) return { index, t: 0, active: index, reading: index }
  const t = (offset - stop.to) / (stops[index + 1].from - stop.to)
  const active = t < 0.5 ? index : index + 1
  const reading = !isLong(timeline, index) ? active : t < 0.26 ? index : t > 0.64 ? index + 1 : -1
  return { index, t, active, reading }
}

/** The nearest offset at which a stop is being held: where a drag of the playhead comes to rest. */
export function settle(timeline: Timeline, offset: number): number {
  const { index, t } = locate(timeline, offset)
  if (t === 0) return offset
  return t < 0.5 ? timeline.stops[index].to : timeline.stops[index + 1].from
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))
export const ease = (value: number) => {
  const v = clamp(value)
  return v * v * (3 - 2 * v)
}
export const span = (value: number, from: number, to: number) => clamp((value - from) / (to - from))

/**
 * The state of the lens along the recording.
 * `built`: how much of the lens has seated, in acts. The landing stop is 0. An
 *   act's opener seats the first of its parts, and each of its chapters moves
 *   the rest a step further, so by an act's last chapter its parts are home.
 * `dock`: 0 to 1 as the lens swings onto the phone's axis on the way into the tour.
 * `dial`: a running count of stops passed, fractional in transit. The rings turn by it.
 * `from`, `to`, `mix`: the kinds of stop the lens is moving between, and how far along.
 */
export type LensState = {
  built: number
  dock: number
  dial: number
  whole: number
  /** The two stops the scroll is between (the same stop twice while holding), and how far the parts have travelled from one to the other. */
  stops: [Stop, Stop]
  travel: number
  from: StopKind
  to: StopKind
  mix: number
}

const OPENER = 0.34

function builtAt(stop: Stop, acts: number) {
  if (stop.kind === 'hero') return 0
  if (stop.kind === 'close') return acts
  return stop.act + OPENER + (1 - OPENER) * (stop.steps ? stop.step / stop.steps : 1)
}

export function lensAt(timeline: Timeline, position: Position): LensState {
  const { stops, acts } = timeline
  const stop = stops[position.index]
  const next = stops[Math.min(stops.length - 1, position.index + 1)]
  const t = position.t
  const long = isLong(timeline, position.index)
  // Parts travel in the middle of a transit, between one stop's copy leaving
  // and the next one's arriving.
  const travel = long ? ease(span(t, 0.12, 0.82)) : ease(span(t, 0.05, 0.95))
  const a = builtAt(stop, acts), b = builtAt(next, acts)
  return {
    built: a + (b - a) * travel,
    dock: stop.kind === 'hero' ? ease(span(t, 0.1, 0.8)) : 1,
    dial: position.index + travel,
    stops: [stop, t === 0 ? stop : next],
    travel: t === 0 ? 0 : travel,
    whole: next.kind === 'close' ? (stop.kind === 'close' ? 1 : ease(span(t, 0.1, 0.85))) : 0,
    from: stop.kind,
    to: t === 0 ? stop.kind : next.kind,
    mix: travel,
  }
}

/** The playhead's place on the rail, 0 to 1 across the tour. */
export function railAt(timeline: Timeline, offset: number) {
  const [from, to] = timeline.tour
  return clamp((offset - from) / (to - from))
}
