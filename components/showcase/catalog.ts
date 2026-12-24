import { chapters, type Chapter } from './chapters'

export type Feature = {
  slug: string
  label: string
  /** Two lines, separated by a newline. */
  title: string
  copy: string
  short: string
  alt: string
  /** Poster in `public/showcase/screens`, without the extension. */
  poster: string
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
  | { kind: 'group'; id: string; group: Group; groupIndex: number }
  | { kind: 'feature'; id: string; feature: Feature; group: Group; groupIndex: number; number: number; inGroup: number }
  | { kind: 'close'; id: 'try-dvren' }

const bySlug = new Map(chapters.map(chapter => [chapter.slug, chapter]))

function feature(slug: string): Feature {
  const chapter = bySlug.get(slug) as Chapter
  return {
    slug,
    label: chapter.label,
    title: chapter.title,
    copy: chapter.copy,
    short: chapter.short,
    alt: chapter.alt,
    poster: chapter.image ?? slug,
  }
}

/**
 * Groups follow the job from request to report. The shape matches the shared
 * feature catalog (groups of features with a label, a two-line title, body and
 * short copy), so replacing this constant is the whole migration.
 */
const groups: Group[] = [
  {
    id: 'request',
    label: 'The request',
    title: 'Start from\nthe request.',
    blurb: 'Open the case and load the request before you leave the office.',
    features: ['cases-locations', 'import'].map(feature),
  },
  {
    id: 'on-site',
    label: 'On site',
    title: 'Work the\nsite.',
    blurb: 'Notes, camera positions, the DVR clock and your media, captured as you go.',
    features: ['notes', 'location', 'time-calibration', 'evidence-capture'].map(feature),
  },
  {
    id: 'report',
    label: 'The report',
    title: 'Hand it\nover.',
    blurb: 'Turn the visit into a report, see the whole case and send it securely.',
    features: ['reports', 'map', 'secure-export'].map(feature),
  },
  {
    id: 'your-phone',
    label: 'Your phone',
    title: 'Set it up\nyour way.',
    blurb: 'Your defaults, your forms, and case data that stays on your device.',
    features: ['settings', 'on-device'].map(feature),
  },
]

const posters = chapters.map(chapter => chapter.image ?? chapter.slug)

/**
 * Pads the tour with clearly marked placeholders so the layout can be judged
 * at the size the new catalog will have. Existing groups grow first, then a
 * fifth group takes the remainder.
 */
export function buildGroups(count?: number): Group[] {
  const real = groups.reduce((sum, group) => sum + group.features.length, 0)
  if (!count || count <= real) return groups
  const padded = groups.map(group => ({ ...group, features: [...group.features] }))
  padded.push({
    id: 'placeholder-group',
    label: 'Placeholder group',
    title: 'More to\ncome.',
    blurb: 'Placeholder group. The new feature catalog fills these slots.',
    features: [],
  })
  for (let n = real + 1; n <= count; n++) {
    const target = padded.reduce((least, group) => group.features.length < least.features.length ? group : least)
    target.features.push({
      slug: 'placeholder-' + n,
      label: 'Placeholder ' + n,
      title: 'Feature ' + n + '\ngoes here.',
      copy: 'Placeholder copy. This slot is held for a feature from the new catalog, with two short sentences about what the officer does and what they get.',
      short: 'Placeholder copy for a feature from the new catalog.',
      alt: 'Placeholder screen.',
      poster: posters[n % posters.length],
      placeholder: true,
    })
  }
  return padded
}

export function buildStops(list: Group[]): Stop[] {
  const stops: Stop[] = [{ kind: 'hero', id: 'start' }]
  let number = 0
  list.forEach((group, groupIndex) => {
    stops.push({ kind: 'group', id: 'group-' + group.id, group, groupIndex })
    group.features.forEach((item, inGroup) => {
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
