import { describe, expect, it } from 'vitest'
import manifest from '@/public/showcase/lens/parts.json'
import type { LensState } from '../timeline'
import { getActs } from '../catalog'
import { buildTimeline, lensAt, locate } from '../timeline'
import { dealParts, partPoses, rigAt, DESKTOP, type Part } from './pose'

const parts = manifest.parts as Part[]
const acts = getActs()
const timeline = buildTimeline(acts)
/** The lens state at a scroll offset, or at the hold of a stop given by id. */
const at = (where: number | string, extra: Partial<LensState> = {}): LensState => {
  const offset = typeof where === 'number' ? where : timeline.stops.find(stop => stop.id === where)!.from
  return { ...lensAt(timeline, locate(timeline, offset)), ...extra }
}
const last = timeline.stops[timeline.stops.length - 2].id
const poses = (where: number | string, spread = 1, aside = 0, intro = 1) => partPoses(parts, timeline.acts, at(where), spread, aside, intro)

describe('dealing the parts to the acts', () => {
  it('gives every part to exactly one act, whatever the number of acts', () => {
    for (const acts of [1, 2, 5, 7, 40]) {
      const dealt = dealParts(parts, acts)
      expect(dealt.flat().map(part => part.name).sort()).toEqual(parts.map(part => part.name).sort())
      expect(dealt.every(group => group.length > 0)).toBe(true)
      expect(dealt.length).toBe(Math.min(acts, parts.length))
    }
  })

  it('starts with the body the rest is built into', () => {
    expect(dealParts(parts, 5)[0][0].name).toBe('housing')
  })
})

describe('where the parts sit', () => {
  it('has every part home at the end, and none on the landing stop', () => {
    for (const pose of poses('try-dvren')) {
      expect(pose.offset).toBeCloseTo(0)
      expect(pose.seated).toBe(1)
    }
    expect(poses(last).every(pose => pose.seated === 1)).toBe(true)
    expect(poses(0).every(pose => pose.seated === 0)).toBe(true)
  })

  it('lays the parts out in order along the axis, in front of the image plane and behind it', () => {
    const laid = new Map(poses(0).map(pose => [pose.name, pose.offset]))
    const front = parts.filter(part => part.side !== 'rear').sort((a, b) => b.order - a.order)
    front.reduce((previous, part) => {
      expect(laid.get(part.name)!).toBeGreaterThanOrEqual(previous)
      return laid.get(part.name)!
    }, 0)
    for (const part of parts.filter(p => p.side === 'rear')) expect(laid.get(part.name)!).toBeLessThan(0)
  })

  it('never holds a part half-way at a stop, and never takes one back off going forward', () => {
    let home = 0
    for (const stop of timeline.stops) {
      const here = poses(stop.id)
      expect(here.every(pose => pose.seated === 0 || pose.seated === 1), stop.id).toBe(true)
      const count = here.filter(pose => pose.seated === 1).length
      expect(count, stop.id).toBeGreaterThanOrEqual(home)
      home = count
    }
  })

  it('brings the first part of each act in with its opener', () => {
    const groups = dealParts(parts, timeline.acts)
    acts.forEach((act, a) => {
      const here = poses(act.slug)
      expect(here.find(pose => pose.name === groups[a][0].name)!.seated, act.slug).toBe(1)
      if (groups[a].length > 1) expect(here.find(pose => pose.name === groups[a][groups[a].length - 1].name)!.seated).toBe(0)
    })
  })

  it('keeps unseated parts off to the side in the tour', () => {
    const groups = dealParts(parts, timeline.acts)
    const here = poses(acts[0].slug, 0.3, 1)
    expect(here.find(pose => pose.name === groups[0][0].name)!.aside).toBe(0)
    for (const part of groups[groups.length - 1]) expect(here.find(pose => pose.name === part.name)!.aside).toBe(1)
    expect(poses(last, 0.3, 1).every(pose => pose.aside === 0)).toBe(true)
  })

  it('opens every act with a part that can be seen from the front', () => {
    const fromFront = new Set(['housing', 'focus_barrel', 'iris_unit', 'zoom_barrel', 'ir_board', 'front_bezel', 'sunshield', 'bracket'])
    for (const group of dealParts(parts, 5)) expect(fromFront.has(group[0].name), group[0].name).toBe(true)
  })

  it('stays assembled through the opening beat until the intro releases it', () => {
    expect(poses(0, 1, 0, 0).every(pose => pose.offset === 0)).toBe(true)
  })

  it('turns the zoom and focus rings opposite ways as stops go by', () => {
    const turn = (name: string) => partPoses(parts, 5, at('try-dvren', { dial: 6 }), 1).find(pose => pose.name === name)!.turn
    expect(turn('zoom_barrel')).toBeGreaterThan(0)
    expect(turn('focus_barrel')).toBeCloseTo(-turn('zoom_barrel'))
  })
})

describe('holding the camera in the frame', () => {
  it('is end-on to the phone in a chapter and on the landing diagonal at both ends', () => {
    expect(rigAt(DESKTOP, at(acts[0].chapters[0].slug)).lean).toBe(90)
    const landing = rigAt(DESKTOP, at(0))
    const closing = rigAt(DESKTOP, at('try-dvren'))
    expect(landing.fall).toBe(closing.fall)
    expect(closing.spread).toBe(0)
  })

  it('moves evenly between two kinds of stop', () => {
    const mid = rigAt(DESKTOP, at(0, { from: 'act', to: 'chapter', mix: 0.5 }))
    expect(mid.lean).toBeCloseTo((DESKTOP.act.lean + DESKTOP.chapter.lean) / 2)
  })
})
