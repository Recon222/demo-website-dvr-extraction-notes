import data from '@/docs/concepts/v2/feature-catalog.json'

/**
 * One feature of the app: a channel in the tour. Copy comes from the shared
 * feature catalog, read from the app's source. Each rocker has a second view.
 */
export type Chapter = {
  slug: string
  label: string
  title: string
  copy: string
  short: string
  keys: [string, string]
  detail: { copy: string; short: string }
}

export type FeatureGroup = { slug: string; label: string; blurb: string; features: Chapter[] }

export const featureGroups: FeatureGroup[] = data.groups.map(group => ({
  slug: group.slug,
  label: group.label,
  blurb: group.blurb,
  features: group.features.map(({ slug, label, title, copy, short, keys, detail }) =>
    ({ slug, label, title, copy, short, keys: [keys[0], keys[1]], detail: { copy: detail.copy, short: detail.short } })),
}))

export const chapters: Chapter[] = featureGroups.flatMap(group => group.features)

type Capture = { image?: string; alt: string; second?: string; secondAlt?: string }

/**
 * What the captures show. `image` names a poster other than the feature's own
 * slug, `second` the poster behind the rocker's second key. A feature whose
 * file is missing shows a slate.
 */
const captures: Record<string, Capture> = {
  dashboard: { alt: 'The DVREN dashboard with open locations by status and time left.' },
  'cases-locations': { alt: 'DVREN case list with locations grouped by occurrence.' },
  import: { alt: 'A recovery request imported into DVREN for review.' },
  map: { alt: 'The case map showing pins for multiple locations.' },
  notes: { alt: 'A step of the notes wizard for a visit.', second: 'case-notes', secondAlt: 'Point-form case notes written from the visit.' },
  location: { alt: 'Location details with the address and coordinates of a site.' },
  'time-calibration': { alt: 'The DVR clock compared with actual time, with the difference shown.' },
  'dvr-retention': { alt: 'DVR information with approximate retention and time left per requested range.' },
  'dvr-details': { alt: 'The DVR and its cameras recorded for the site.' },
  'evidence-capture': { alt: 'Photo, video and audio capture inside a location.' },
  autosave: { alt: 'A wizard step saved as the officer works.' },
  'case-notes': { alt: 'Point-form case notes in editable sections.' },
  reports: { alt: 'The extraction notes report ready to preview and share.', second: 'time-calibration', secondAlt: 'The calibration data recorded for the time offset report.' },
  'secure-export': { alt: 'Export options for building a case archive.' },
  'agency-cloud': { alt: 'The setup wizard for an agency-owned cloud project.' },
  settings: { alt: 'Settings pages for the unit\u2019s defaults.' },
  'form-fields': { alt: 'The form profile picker with per-step field toggles.' },
  'on-device': { alt: 'The DVREN biometric lock screen.' },
}

/** The poster name and description for a feature's first or second view. */
export function capture(chapter: Chapter, second = false) {
  const entry = captures[chapter.slug]
  const first = entry?.image ?? chapter.slug
  return second && entry?.second
    ? { image: entry.second, alt: entry.secondAlt ?? chapter.label }
    : { image: first, alt: entry?.alt ?? chapter.label + ' in DVREN.' }
}

export const number = (value: number) => String(value).padStart(2, '0')
export const screenPath = (name: string) => '/showcase/screens/' + name + '.webp'
