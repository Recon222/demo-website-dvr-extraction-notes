import { featureGroups, type Chapter, type FeatureGroup } from './chapters'

/** A stretch of the job. Its features are the channels of one multi-view page. */
export type Group = { id: string; title: string; line: string; features: Chapter[] }

export type Stop =
  | { kind: 'start'; id: string }
  | { kind: 'group'; id: string; group: Group; index: number }
  | { kind: 'feature'; id: string; chapter: Chapter; group: Group; channel: number; first: boolean }
  | { kind: 'wall'; id: string }
  | { kind: 'close'; id: string }

export type Catalog = {
  groups: Group[]
  features: Chapter[]
  stops: Stop[]
  /** Stop index of each feature slug, group id and fixed stop. */
  at: Record<string, number>
}

/** Nothing here depends on how many groups there are or how large each is. */
export function build(source: readonly FeatureGroup[]): Catalog {
  const groups: Group[] = source.map(group => ({ id: group.slug, title: group.label, line: group.blurb, features: group.features }))
  const stops: Stop[] = [{ kind: 'start', id: 'start' }]
  const features: Chapter[] = []
  groups.forEach((group, index) => {
    stops.push({ kind: 'group', id: 'group-' + group.id, group, index })
    group.features.forEach((chapter, n) => {
      features.push(chapter)
      stops.push({ kind: 'feature', id: chapter.slug, chapter, group, channel: features.length, first: n === 0 })
    })
  })
  stops.push({ kind: 'wall', id: 'channels' }, { kind: 'close', id: 'try-dvren' })
  return { groups, features, stops, at: Object.fromEntries(stops.map((stop, i) => [stop.id, i])) }
}

/** The homepage catalog. */
export const site = build(featureGroups)
