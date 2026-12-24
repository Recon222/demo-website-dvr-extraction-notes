import { describe, expect, it } from 'vitest'
import { allChapters, getActs } from './catalog'
import { buildTimeline, lensAt, locate, railAt, settle } from './timeline'

const full = buildTimeline(getActs())
const short = buildTimeline(getActs('final'))

describe('the tour as a recording', () => {
  it('is built from the catalog, whatever its size', () => {
    for (const [timeline, acts] of [[full, getActs()], [short, getActs('final')]] as const) {
      const chapters = allChapters(acts)
      expect(timeline.chapters).toBe(chapters.length)
      expect(timeline.stops.map(stop => stop.id)).toEqual([
        'start', ...acts.flatMap(act => [act.slug, ...act.chapters.map(chapter => chapter.slug)]), 'try-dvren',
      ])
      expect(new Set(timeline.stops.map(stop => stop.id)).size).toBe(timeline.stops.length)
    }
    expect(full.chapters).toBe(24)
    expect(short.chapters).toBe(11)
  })

  it('stays within fifteen and a half screens at 24 chapters', () => {
    expect(full.length).toBeLessThanOrEqual(15.5)
    expect(short.length).toBeLessThan(full.length)
  })

  it('keeps stops in order, each hold after the one before', () => {
    full.stops.reduce((previous, stop) => {
      expect(stop.from).toBeGreaterThan(previous)
      expect(stop.to).toBeGreaterThan(stop.from)
      return stop.to
    }, -1)
  })
})

describe('locating the scroll', () => {
  it('reads a stop for the whole of its hold and flips at the middle of a transit', () => {
    const a = full.stops[3], b = full.stops[4]
    expect(locate(full, (a.from + a.to) / 2)).toMatchObject({ index: 3, t: 0, active: 3, reading: 3 })
    const gap = b.from - a.to
    expect(locate(full, a.to + gap * 0.4)).toMatchObject({ active: 3, reading: 3 })
    expect(locate(full, a.to + gap * 0.6)).toMatchObject({ active: 4, reading: 4 })
  })

  it('shows no copy in the middle of the handoff, where the lens has the stage', () => {
    const hero = full.stops[0], opener = full.stops[1]
    const at = (t: number) => locate(full, hero.to + (opener.from - hero.to) * t)
    expect(at(0.05).reading).toBe(0)
    expect(at(0.5).reading).toBe(-1)
    expect(at(0.9).reading).toBe(1)
  })

  it('clamps before the start and after the end', () => {
    expect(locate(full, -3)).toMatchObject({ index: 0, reading: 0 })
    expect(locate(full, 999).reading).toBe(full.stops.length - 1)
  })

  it('settles a released playhead on the nearer hold and leaves a held one alone', () => {
    const a = full.stops[5], b = full.stops[6]
    expect(settle(full, a.from + 0.01)).toBe(a.from + 0.01)
    expect(settle(full, a.to + (b.from - a.to) * 0.2)).toBe(a.to)
    expect(settle(full, a.to + (b.from - a.to) * 0.8)).toBe(b.from)
  })

  it('runs the playhead from the first opener to the last chapter', () => {
    expect(railAt(full, 0)).toBe(0)
    expect(railAt(full, full.tour[0])).toBe(0)
    expect(railAt(full, full.tour[1])).toBe(1)
    expect(railAt(full, (full.tour[0] + full.tour[1]) / 2)).toBeCloseTo(0.5)
  })
})

describe('the lens along the recording', () => {
  const at = (timeline: typeof full, offset: number) => lensAt(timeline, locate(timeline, offset))

  it('starts apart and off the phone axis, and ends whole', () => {
    expect(at(full, 0)).toMatchObject({ built: 0, dock: 0, whole: 0, from: 'hero', to: 'hero' })
    const end = at(full, full.length)
    expect(end.built).toBe(full.acts)
    expect(end.whole).toBe(1)
  })

  it('never takes a part back off while scrolling forward', () => {
    for (const timeline of [full, short]) {
      let previous = -1
      for (let offset = 0; offset <= timeline.length; offset += 0.01) {
        const { built } = at(timeline, offset)
        expect(built).toBeGreaterThanOrEqual(previous - 1e-9)
        previous = built
      }
    }
  })

  it('moves a part on every chapter, and has an act home by its last chapter', () => {
    const chapters = full.stops.filter(stop => stop.kind === 'chapter')
    chapters.reduce((previous, stop) => {
      const { built } = at(full, stop.from)
      expect(built).toBeGreaterThan(previous)
      return built
    }, 0)
    for (const stop of chapters.filter(s => s.step === s.steps)) expect(at(full, stop.from).built).toBeCloseTo(stop.act + 1)
  })

  it('is on the phone axis for the whole tour', () => {
    for (const stop of full.stops.slice(1)) expect(at(full, stop.from).dock).toBe(1)
  })
})
