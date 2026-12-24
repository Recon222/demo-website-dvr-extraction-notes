import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildGroups, buildStops, focalLength, screenPath } from './catalog'

describe('feature catalog', () => {
  it('ships eleven real features in four groups, each with a poster on disk', () => {
    const groups = buildGroups()
    const features = groups.flatMap(group => group.features)
    expect(groups).toHaveLength(4)
    expect(features).toHaveLength(11)
    expect(features.some(feature => feature.placeholder)).toBe(false)
    for (const feature of features) expect(existsSync('public' + screenPath(feature.poster)), feature.slug).toBe(true)
  })
  it('pads to the requested size with clearly marked placeholders and a fifth group', () => {
    const groups = buildGroups(24)
    const features = groups.flatMap(group => group.features)
    expect(groups).toHaveLength(5)
    expect(features).toHaveLength(24)
    expect(new Set(features.map(feature => feature.slug)).size).toBe(24)
    const padded = features.filter(feature => feature.placeholder)
    expect(padded).toHaveLength(13)
    for (const feature of padded) expect(feature.label + feature.copy).toMatch(/placeholder/i)
    expect(Math.min(...groups.map(group => group.features.length))).toBeGreaterThanOrEqual(4)
  })
  it('keeps two-line titles', () => {
    for (const group of buildGroups(24)) {
      expect(group.title.split('\n')).toHaveLength(2)
      for (const feature of group.features) expect(feature.title.split('\n')).toHaveLength(2)
    }
  })
  it('orders the stops as hero, then each group opener before its features, then the close', () => {
    const stops = buildStops(buildGroups())
    expect(stops[0].kind).toBe('hero')
    expect(stops[1].kind).toBe('group')
    expect(stops[stops.length - 1].id).toBe('try-dvren')
    expect(stops.filter(stop => stop.kind === 'feature').map(stop => stop.kind === 'feature' && stop.number))
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(new Set(stops.map(stop => stop.id)).size).toBe(stops.length)
  })
  it('labels groups with focal lengths printed on a real 2.8 to 12 mm lens', () => {
    expect([0, 1, 2, 3, 4].map(i => focalLength(i, 5))).toEqual(['2.8', '4', '6', '8', '12'])
    expect(focalLength(0, 4)).toBe('2.8')
    expect(focalLength(3, 4)).toBe('12')
    expect(focalLength(0, 1)).toBe('2.8')
  })
})
