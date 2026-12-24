import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { build, LONG, site } from './catalog'
import { capture, featureGroups } from './chapters'
import { findPosters } from './recordings'
import { aimAt, poseAt, reach, rest } from './camera/CameraRig'
import { split } from './Phone'
import { follow, locate, PLATEAU, restFor, shape } from './useScrub'

describe('catalog', () => {
  it('opens every group before its features and ends on the wall and the close', () => {
    const kinds = site.stops.map(stop => stop.kind)
    expect(kinds[0]).toBe('start')
    expect(kinds.slice(-2)).toEqual(['wall', 'close'])
    site.stops.forEach((stop, i) => {
      if (stop.kind === 'feature' && stop.first) expect(site.stops[i - 1]).toMatchObject({ kind: 'group', group: stop.group })
      if (stop.kind === 'group') expect(site.stops[i + 1]).toMatchObject({ kind: 'feature', group: stop.group, first: stop.from === 0 })
    })
  })

  it('numbers channels across groups and keeps every deep link unique', () => {
    const channels = site.stops.flatMap(stop => stop.kind === 'feature' ? [stop.channel] : [])
    expect(channels).toEqual(site.features.map((_, i) => i + 1))
    expect(new Set(Object.keys(site.at)).size).toBe(site.stops.length)
    expect(site.at['time-calibration']).toBeGreaterThan(0)
  })

  it('breaks a long group with a second multi-view at its midpoint, and leaves short groups alone', () => {
    for (const group of site.groups) {
      const looks = site.stops.filter(stop => stop.kind === 'group' && stop.group === group)
      expect(looks).toHaveLength(group.features.length > LONG ? 2 : 1)
    }
    const nine = build([{ slug: 'a', label: 'A', blurb: '', features: site.features.slice(0, 9) }])
    const second = nine.stops.findIndex(stop => stop.kind === 'group' && stop.from > 0)
    expect(nine.stops[second]).toMatchObject({ id: 'group-a-2', from: 5 })
    expect(nine.stops[second - 1]).toMatchObject({ kind: 'feature', channel: 5 })
    expect(nine.stops[second + 1]).toMatchObject({ kind: 'feature', channel: 6, first: false })
    const runs = nine.stops.map(stop => stop.kind).join(' ').split('group').map(run => run.trim().split(' ').filter(kind => kind === 'feature').length)
    expect(Math.max(...runs)).toBeLessThanOrEqual(LONG)
  })

  it('carries the shared catalog: every group and feature, in order, with two-line titles', () => {
    expect(site.groups.map(group => group.features.length)).toEqual(featureGroups.map(group => group.features.length))
    expect(site.features.length).toBeGreaterThanOrEqual(18)
    expect(new Set(site.features.map(feature => feature.slug)).size).toBe(site.features.length)
    for (const feature of site.features) {
      expect(feature.title.split('\n')).toHaveLength(2)
      expect(feature.keys).toHaveLength(2)
      expect(feature.copy.length).toBeGreaterThan(40)
    }
  })

  it('does not depend on the number of groups or their sizes', () => {
    const one = build([{ slug: 'only', label: 'Only', blurb: '', features: site.features.slice(0, 1) }])
    expect(one.stops.map(stop => stop.kind)).toEqual(['start', 'group', 'feature', 'wall', 'close'])
    const uneven = build([
      { slug: 'a', label: 'A', blurb: '', features: site.features.slice(0, 9) },
      { slug: 'b', label: 'B', blurb: '', features: site.features.slice(9, 10) },
    ])
    expect(uneven.stops.filter(stop => stop.kind === 'feature')).toHaveLength(10)
    expect(uneven.at['group-b']).toBe(12)
  })

  it('names a poster for every view and tells a missing capture from a present one', () => {
    const posters = findPosters()
    expect(posters).toContain('walkthrough')
    expect(posters).toContain(capture(site.features.find(feature => feature.slug === 'location')!).image)
    expect(capture(site.features.find(feature => feature.slug === 'notes')!, true).image).toBe('case-notes')
    expect(posters).toContain('case-notes')
    const missing = site.features.filter(feature => !posters.includes(capture(feature).image))
    for (const feature of missing) expect(capture(feature, true).image).toBe(feature.slug)
    expect(findPosters(() => ['a.webp', 'b.mp4', 'c.webp'])).toEqual(['a', 'c'])
  })
})

describe('scroll model', () => {
  const tops = [0, 900, 1700, 2300, 2900]

  it('maps a scroll offset to a fractional stop', () => {
    expect(locate(-50, tops)).toBe(0)
    expect(locate(450, tops)).toBe(0.5)
    expect(locate(1700, tops)).toBe(2)
    expect(locate(2000, tops)).toBe(2.5)
    expect(locate(99999, tops)).toBe(4)
  })

  it('holds each stop over a plateau and scrubs between plateaus', () => {
    expect(shape(3)).toBe(3)
    expect(shape(3 + PLATEAU)).toBe(3)
    expect(shape(3 - PLATEAU)).toBe(3)
    expect(shape(3.5)).toBe(3.5)
    expect(shape(3.4)).toBeGreaterThan(3)
    expect(shape(3.4)).toBeLessThan(3.5)
  })

  it('never moves the picture against the hand', () => {
    let before = shape(0)
    for (let scrolled = 0; scrolled <= 6; scrolled += 0.013) {
      const now = shape(scrolled)
      expect(now).toBeGreaterThanOrEqual(before)
      before = now
    }
    let shown = 2
    for (let i = 0; i < 120; i++) {
      const next = follow(shown, 3, 1 / 60)
      expect(next).toBeGreaterThanOrEqual(shown)
      expect(next).toBeLessThanOrEqual(3)
      shown = next
    }
    expect(shown).toBe(3)
  })

  it('finishes a half-made move in the direction it was going, and rests inside a plateau', () => {
    expect(restFor(4.1, true)).toBe(4.1)
    expect(restFor(4.9, false)).toBe(4.9)
    const on = restFor(4.4, true)
    const back = restFor(4.4, false)
    expect(shape(on)).toBe(5)
    expect(shape(back)).toBe(4)
    // A small nudge from either rest does not change the stop shown.
    for (const rest of [on, back]) for (const nudge of [-0.03, 0.03]) expect(shape(rest + nudge)).toBe(shape(rest))
  })

  it('lands a far jump at once instead of passing through every stop', () => {
    expect(follow(1, 14, 1 / 60)).toBe(14)
  })
})

describe('camera behaviour', () => {
  const lens = { x: 800, y: 280 }

  it('turns toward a subject without ever facing away from the visitor', () => {
    const right = aimAt(lens, { x: 1200, y: 480 }, 450)
    const left = aimAt(lens, { x: 320, y: 470 }, 450)
    expect(right.pan).toBeGreaterThan(25)
    expect(left.pan).toBeLessThan(-25)
    for (const far of [{ x: 5000, y: 300 }, { x: -5000, y: 300 }, { x: 800, y: -4000 }]) {
      const pose = aimAt(lens, far, 450)
      expect(Math.abs(pose.pan)).toBeLessThanOrEqual(58)
      expect(pose.tilt).toBeLessThanOrEqual(58)
    }
  })

  it('leaves the visitor once, at the hero, and stays on the phone through openers and features', () => {
    for (const stop of site.stops) {
      const pose = rest(stop)
      if (stop.kind === 'feature' || stop.kind === 'group') expect(pose).toMatchObject({ subject: 'phone', ir: 1 })
      if (stop.kind === 'start' || stop.kind === 'close') expect(pose).toMatchObject({ subject: 'visitor', ir: 0 })
    }
    expect(rest(site.stops[1]).zoom).toBeGreaterThan(rest(site.stops[2]).zoom)
  })

  it('turns to the handset while the IR comes up, as one move that is a pure function of position', () => {
    const visitor = { pan: 0, tilt: 58 }
    const phone = { pan: 40, tilt: 52 }
    const look = (subject: string) => subject === 'visitor' ? visitor : phone
    const steps = [0, 0.25, 0.5, 0.75, 1].map(t => poseAt(t, site.stops, look))
    expect(steps[0]).toMatchObject({ pan: 0, ir: 0 })
    expect(steps[4]).toMatchObject({ pan: 40, tilt: 52, ir: 1 })
    for (const key of ['pan', 'ir'] as const) {
      const values = steps.map(step => step[key])
      expect([...values].sort((a, b) => a - b)).toEqual(values)
    }
    expect(steps[2].pan).toBeGreaterThan(10)
    expect(steps[2].ir).toBeGreaterThan(0.2)
    expect(poseAt(0.5, site.stops, look)).toEqual(steps[2])
    expect(steps.map(step => reach(step, visitor, phone))).toEqual([0, ...steps.slice(1, 4).map(step => reach(step, visitor, phone)), 1])
    expect(reach(steps[2], visitor, phone)).toBeGreaterThan(reach(steps[1], visitor, phone))
  })
})

describe('multi-view split', () => {
  it('chooses the grid by the number of channels and leaves at most two spare cells', () => {
    expect(split(2)).toEqual({ cols: 2, rows: 1 })
    expect(split(4)).toEqual({ cols: 2, rows: 2 })
    expect(split(5)).toEqual({ cols: 3, rows: 2 })
    expect(split(8)).toEqual({ cols: 3, rows: 3 })
    for (const group of site.groups) {
      const { cols, rows } = split(group.features.length)
      expect(cols * rows - Math.min(9, group.features.length)).toBeLessThanOrEqual(2)
      expect(cols * rows).toBeGreaterThanOrEqual(Math.min(9, group.features.length))
    }
  })
})
