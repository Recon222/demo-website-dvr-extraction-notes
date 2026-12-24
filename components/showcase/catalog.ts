import source from './features.json'

export type Feature = {
  slug: string
  label: string
  /** Two lines, separated by a newline. */
  title: string
  copy: string
  short: string
  alt: string
  /** Still in `public/showcase/screens`, without the extension. Absent until the feature is captured. */
  poster?: string
  placeholder?: true
}

export type Group = {
  id: string
  label: string
  /** Two lines, separated by a newline. */
  title: string
  blurb: string
  features: Feature[]
}

/** One entry per scroll position of the tour, in page order. */
export type Stop =
  | { kind: 'hero'; id: 'start' }
  | { kind: 'group'; id: string; group: Group; groupIndex: number; /** The features this opener introduces. */ features: Feature[]; continued: boolean }
  | { kind: 'feature'; id: string; feature: Feature; group: Group; groupIndex: number; number: number; inGroup: number }
  | { kind: 'close'; id: 'try-dvren' }

/** The catalog names its groups in a word or two. The opener needs a headline. */
const titles: Record<string, string> = {
  request: 'Start from\nthe request.',
  'on-scene': 'Work the\nscene.',
  'report-export': 'Hand it\nover.',
  'team-cloud': 'Share it with\nyour unit.',
  'setup-security': 'Set it up\nyour way.',
}

/** Stills that exist in `public/showcase/screens`. A feature without one shows a designed empty screen. */
const stills: Record<string, string> = {
  'cases-locations': 'cases-locations', import: 'import', notes: 'notes', location: 'location',
  'time-calibration': 'time-calibration', 'evidence-capture': 'evidence-capture', reports: 'reports',
  map: 'map', 'secure-export': 'secure-export', settings: 'settings', 'on-device': 'on-device',
}

/**
 * Groups follow the job, from the request to the report. The data is the
 * shared feature catalog, trimmed by `scripts/showcase/sync-catalog.mjs`.
 */
const groups: Group[] = source.groups.map(group => ({
  id: group.slug,
  label: group.label,
  title: titles[group.slug] ?? group.label + '.\n ',
  blurb: group.blurb,
  features: group.features.map(feature => ({
    ...feature,
    alt: 'DVREN screen: ' + feature.label + '.',
    poster: stills[feature.slug],
  })),
}))

/**
 * Pads the tour with clearly marked placeholders so the layout can be judged
 * beyond the size of today's catalog. The shortest group grows first.
 */
export function buildGroups(count?: number): Group[] {
  const real = groups.reduce((sum, group) => sum + group.features.length, 0)
  if (!count || count <= real) return groups
  const padded = groups.map(group => ({ ...group, features: [...group.features] }))
  for (let n = real + 1; n <= count; n++) {
    const target = padded.reduce((least, group) => group.features.length < least.features.length ? group : least)
    target.features.push({
      slug: 'placeholder-' + n,
      label: 'Placeholder ' + n,
      title: 'Feature ' + n + '\ngoes here.',
      copy: 'Placeholder copy. This slot is held for a future feature, with two short sentences about what the officer does and what they get.',
      short: 'Placeholder copy for a future feature.',
      alt: 'Placeholder screen.',
      placeholder: true,
    })
  }
  return padded
}

/** A group with more features than this gets a rest in the middle. */
const LONG = 6

export function buildStops(list: Group[]): Stop[] {
  const stops: Stop[] = [{ kind: 'hero', id: 'start' }]
  let number = 0
  list.forEach((group, groupIndex) => {
    // A long group pauses half way: a second opener lists what is still to come.
    const half = group.features.length > LONG ? Math.ceil(group.features.length / 2) : group.features.length
    stops.push({ kind: 'group', id: 'group-' + group.id, group, groupIndex, features: group.features.slice(0, half), continued: false })
    group.features.forEach((item, inGroup) => {
      if (inGroup === half) {
        stops.push({ kind: 'group', id: 'group-' + group.id + '-continued', group, groupIndex, features: group.features.slice(half), continued: true })
      }
      number++
      stops.push({ kind: 'feature', id: item.slug, feature: item, group, groupIndex, number, inGroup })
    })
  })
  stops.push({ kind: 'close', id: 'try-dvren' })
  return stops
}

/** The focal lengths printed on the box of a 2.8 to 12 mm varifocal. */
const STEPS = ['2.8', '3.6', '4', '6', '8', '12']

/**
 * Each group sits at one zoom step, widest first. Five groups take the five
 * steps an installer would name; other counts spread across the printed set.
 */
export function focalLength(groupIndex: number, groupCount: number) {
  const steps = groupCount === 5 ? STEPS.filter(step => step !== '3.6') : STEPS
  const t = groupCount > 1 ? groupIndex / (groupCount - 1) : 0
  return steps[Math.round(t * (steps.length - 1))]
}

export const number = (value: number) => String(value).padStart(2, '0')
export const screenPath = (slug: string) => '/showcase/screens/' + slug + '.webp'
