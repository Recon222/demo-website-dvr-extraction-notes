import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { build, site } from './catalog'
import { capture, featureGroups } from './chapters'
import { findPosters } from './recordings'
import { aimAt, poseAt, rest } from './camera/CameraRig'
import { follow, locate, target } from './useScrub'

describe('catalog', () => {
  it('opens every group before its features and ends on the wall and the close', () => {
    const kinds = site.stops.map(stop => stop.kind)
    expect(kinds[0]).toBe('start')
    expect(kinds.slice(-2)).toEqual(['wall', 'close'])
    site.stops.forEach((stop, i) => {
      if (stop.kind === 'feature' && stop.first) expect(site.stops[i - 1]).toMatchObject({ kind: 'group', group: stop.group })
      if (stop.kind === 'group') expect(site.stops[i + 1]).toMatchObject({ kind: 'feature', first: true })
    })
  })

  it('numbers channels across groups and keeps every deep link unique', () => {
    const channels = site.stops.flatMap(stop => stop.kind === 'feature' ? [stop.channel] : [])
    expect(channels).toEqual(site.features.map((_, i) => i + 1))
    expect(new Set(Object.keys(site.at)).size).toBe(site.stops.length)
    expect(site.at['time-calibration']).toBeGreaterThan(0)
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
    expect(uneven.at['group-b']).toBe(11)
  })

  it('names a poster for every view and tells a missing capture from a present one', () => {
    const posters = findPosters()
    expect(posters).toContain('walkthrough')
    expect(posters).toContain(capture(site.features.find(feature => feature.slug === 'location')!).image)
    expect(capture(site.features.find(feature => feature.slug === 'notes')!, true).image).toBe('reports')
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

  it('rests on a whole stop at every scroll offset once the page is still', () => {
    for (let offset = 0; offset <= 2900; offset += 37) {
      const shown = target(locate(offset, tops), true)
      expect(Number.isInteger(shown)).toBe(true)
      expect(Math.abs(shown - locate(offset, tops))).toBeLessThanOrEqual(0.5)
    }
  })

  it('follows the scroll while it moves and settles without overshoot', () => {
    expect(target(2.4, false)).toBe(2.4)
    let shown = 2.4
    for (let i = 0; i < 240; i++) {
      const next = follow(shown, 2, 1 / 60, true)
      expect(next).toBeLessThanOrEqual(shown)
      expect(next).toBeGreaterThanOrEqual(2)
      shown = next
    }
    expect(shown).toBe(2)
  })

  it('lands a far jump at once instead of passing through every stop', () => {
    expect(follow(1, 14, 1 / 60, false)).toBe(14)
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
      expect(pose.tilt).toBeLessThanOrEqual(63)
    }
  })

  it('rests on the visitor at openers and on the phone at features', () => {
    for (const stop of site.stops) {
      const pose = rest(stop)
      if (stop.kind === 'feature') expect(pose).toMatchObject({ subject: 'phone', ir: 1 })
      if (stop.kind === 'group') expect(pose.subject).toBe('visitor')
      if (stop.kind === 'start' || stop.kind === 'close') expect(pose.ir).toBe(0)
    }
  })

  it('is a pure function of the picture position and reads the headline on the way to a first feature', () => {
    const look = (subject: string) => subject === 'phone' ? { pan: 40, tilt: 60 } : subject === 'copy' ? { pan: -40, tilt: 58 } : { pan: 0, tilt: 63 }
    const first = site.stops.findIndex(stop => stop.kind === 'feature')
    expect(poseAt(first, site.stops, look)).toMatchObject({ pan: 40, tilt: 60, ir: 1, zoom: 1 })
    expect(poseAt(first - 0.5, site.stops, look).pan).toBeCloseTo(-40)
    expect(poseAt(0, site.stops, look)).toMatchObject({ pan: 0, ir: 0 })
    expect(poseAt(0.5, site.stops, look)).toEqual(poseAt(0.5, site.stops, look))
    const ir = [0, 0.25, 0.5, 0.75, 1].map(t => poseAt(t, site.stops, look).ir)
    expect([...ir].sort((a, b) => a - b)).toEqual(ir)
    expect(ir[4]).toBe(1)
  })
})
