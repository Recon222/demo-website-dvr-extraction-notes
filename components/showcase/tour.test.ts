import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { build, padded, site } from './catalog'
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

  it('holds at 24 features in five groups with a poster behind every channel', () => {
    expect(padded.features).toHaveLength(24)
    expect(padded.groups).toHaveLength(5)
    expect(new Set(padded.features.map(feature => feature.slug)).size).toBe(24)
    for (const feature of padded.features) {
      expect(existsSync(`public/showcase/screens/${feature.image ?? feature.slug}.webp`)).toBe(true)
    }
  })

  it('does not depend on the number of groups or features', () => {
    const one = build([{ id: 'only', title: 'Only', line: '', features: site.features.slice(0, 1) }])
    expect(one.stops.map(stop => stop.kind)).toEqual(['start', 'group', 'feature', 'wall', 'close'])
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
