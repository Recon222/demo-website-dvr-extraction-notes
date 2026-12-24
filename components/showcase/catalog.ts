import source from './feature-catalog.json'

/**
 * The tour's content: acts (the stages of the job) holding chapters (features).
 * Everything on the page is derived from this list. No layout assumes a count.
 *
 * `feature-catalog.json` is a copy of the shared catalog in
 * `docs/concepts/v2/`, read from the app repository. A test keeps the two the same.
 */
export type Chapter = {
  slug: string
  label: string
  /** Two lines, split on "\n". */
  title: string
  copy: string
  short: string
  alt: string
  /** True when `/showcase/screens/<slug>.webp` exists. Without it the phone shows the shot list instead. */
  captured: boolean
  /** The app screens a recording of this feature should show, from the catalog. */
  shots: string[]
  /** True for features the site did not have before this catalog. */
  fresh: boolean
}

export type Act = {
  slug: string
  /** One or two short words, set large on the act opener. */
  word: string
  label: string
  summary: string
  chapters: Chapter[]
}

/** The large word for each group. A group this map does not know uses its label. */
const WORDS: Record<string, string> = {
  request: 'Request',
  'on-scene': 'On scene',
  'report-export': 'Report',
  'team-cloud': 'Team',
  'setup-security': 'Setup',
}

/**
 * Features with a poster in `/showcase/screens`. A test checks this list
 * against the folder, so adding a capture means adding its slug here.
 */
const CAPTURED = new Set([
  'cases-locations', 'import', 'map', 'notes', 'location', 'time-calibration', 'evidence-capture', 'reports',
  'secure-export', 'settings', 'on-device',
])

const acts: Act[] = source.groups.map(group => ({
  slug: 'act-' + group.slug,
  word: WORDS[group.slug] ?? group.label,
  label: group.label,
  summary: group.blurb,
  chapters: group.features.map(feature => ({
    slug: feature.slug,
    label: feature.label,
    title: feature.title,
    copy: feature.copy,
    short: feature.short,
    alt: `DVREN, ${feature.label}: ${feature.short}`,
    captured: CAPTURED.has(feature.slug),
    shots: feature.screens,
    fresh: feature.siteStatus === 'new',
  })),
}))

/**
 * The full catalog, or only the features the site already had. The short form
 * is how the page is checked at the earlier count (`/?features=final`).
 */
export function getActs(only: 'all' | 'final' = 'all'): Act[] {
  if (only === 'all') return acts
  return acts
    .map(act => ({ ...act, chapters: act.chapters.filter(chapter => !chapter.fresh) }))
    .filter(act => act.chapters.length)
}

export const allChapters = (list: Act[] = acts) => list.flatMap(act => act.chapters)
export const pad = (value: number) => String(value).padStart(2, '0')
export const screenPath = (chapter: Chapter) => '/showcase/screens/' + chapter.slug + '.webp'
