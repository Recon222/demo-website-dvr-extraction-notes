import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildGroups, buildStops, focalLength, screenPath } from './catalog'

describe('feature catalog', () => {
  it('carries the shared catalog: 23 features in five groups, and never points at a still that is not on disk', () => {
    const groups = buildGroups()
    const features = groups.flatMap(group => group.features)
    expect(groups.map(group => group.id)).toEqual(['request', 'on-scene', 'report-export', 'team-cloud', 'setup-security'])
    expect(features).toHaveLength(23)
    expect(features.some(feature => feature.placeholder)).toBe(false)
    for (const feature of features) if (feature.poster) expect(existsSync('public' + screenPath(feature.poster)), feature.slug).toBe(true)
    expect(features.filter(feature => !feature.poster).map(feature => feature.slug))
      .toEqual(['media-library', 'media-document', 'case-map-export', 'team-devices', 'cloud-sync'])
    // Every still on disk for a catalog feature is used: a new capture cannot be forgotten.
    for (const feature of features) expect(!!feature.poster, feature.slug).toBe(existsSync('public' + screenPath(feature.slug)))
  })
  it('keeps every slug the site already links to', () => {
    const slugs = buildGroups().flatMap(group => group.features).map(feature => feature.slug)
    for (const slug of ['cases-locations', 'import', 'notes', 'location', 'time-calibration', 'evidence-capture',
      'reports', 'map', 'secure-export', 'settings', 'on-device']) expect(slugs).toContain(slug)
  })
  it('pads beyond the catalog with clearly marked placeholders, shortest group first', () => {
    const groups = buildGroups(30)
    const features = groups.flatMap(group => group.features)
    expect(groups).toHaveLength(5)
    expect(features).toHaveLength(30)
    expect(new Set(features.map(feature => feature.slug)).size).toBe(30)
    const padded = features.filter(feature => feature.placeholder)
    expect(padded).toHaveLength(7)
    for (const feature of padded) expect(feature.label + feature.copy).toMatch(/placeholder/i)
    expect(Math.min(...groups.map(group => group.features.length))).toBeGreaterThanOrEqual(5)
  })
  it('keeps two-line titles', () => {
    for (const group of buildGroups(30)) {
      expect(group.title.split('\n')).toHaveLength(2)
      for (const feature of group.features) expect(feature.title.split('\n')).toHaveLength(2)
    }
  })
  it('orders the stops as hero, then each group opener before its features, then the close', () => {
    const stops = buildStops(buildGroups())
    expect(stops[0].kind).toBe('hero')
    expect(stops[1].kind).toBe('group')
    expect(stops[stops.length - 1].id).toBe('try-dvren')
    // The group of eight pauses half way with a second opener for the four still to come.
    const rest = stops.find(stop => stop.kind === 'group' && stop.continued)
    expect(rest).toMatchObject({ id: 'group-on-scene-continued', groupIndex: 1 })
    expect(rest && rest.kind === 'group' && rest.features.map(feature => feature.slug)).toEqual(['dvr-details', 'evidence-capture', 'media-library', 'autosave'])
    expect(stops.filter(stop => stop.kind === 'group' && !stop.continued)).toHaveLength(5)
    expect(stops.filter(stop => stop.kind === 'group' && stop.continued)).toHaveLength(1)
    expect(stops.filter(stop => stop.kind === 'feature').map(stop => stop.kind === 'feature' && stop.number))
      .toEqual(Array.from({ length: 23 }, (_, i) => i + 1))
    expect(new Set(stops.map(stop => stop.id)).size).toBe(stops.length)
  })
  it('labels groups with focal lengths printed on a real 2.8 to 12 mm lens', () => {
    expect([0, 1, 2, 3, 4].map(i => focalLength(i, 5))).toEqual(['2.8', '4', '6', '8', '12'])
    expect(focalLength(0, 4)).toBe('2.8')
    expect(focalLength(3, 4)).toBe('12')
    expect(focalLength(0, 1)).toBe('2.8')
  })
})
