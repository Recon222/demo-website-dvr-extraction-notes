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
 * What the existing captures show. `image` names a poster other than the
 * feature's own slug, `second` the poster behind the rocker's second key. A
 * feature with no entry here, or whose file is missing, shows a slate.
 */
const captures: Record<string, Capture> = {
  'cases-locations': { alt: 'DVREN case list with locations grouped by occurrence.', second: 'site', secondAlt: 'Location information for one address within the case.' },
  import: { alt: 'A request imported into DVREN for review.' },
  notes: { alt: 'Point-form case notes for a visit to Main Street Laundry.', second: 'reports', secondAlt: 'Review screen for the PDF report built from the visit notes.' },
  location: { image: 'site', alt: 'Location details with the address and coordinates of a site.', second: 'cameras', secondAlt: 'A named camera with its own latitude and longitude.' },
  'time-calibration': { alt: 'The DVR reads 16:04:43. Actual time is 16:02:43. The DVR is two minutes ahead.', second: 'adjusted-ranges', secondAlt: 'Requested time 02:00 to 02:30. Adjusted DVR time 02:02 to 02:32.' },
  'evidence-capture': { alt: 'The location media library with photo, video and audio tabs.' },
  reports: { alt: 'Case completion details with options to preview the exported PDF and time offset report.', second: 'time-calibration', secondAlt: 'The calibration data recorded for the time offset report.' },
  map: { alt: 'The case map showing pins for multiple locations.', second: 'site', secondAlt: 'The location details for a site in the case.' },
  'secure-export': { alt: 'Export options for building a case archive.', second: 'security', secondAlt: 'Face ID controls for app access and export protection.' },
  settings: { alt: 'Settings for customizing the notes wizard.' },
  'on-device': { alt: 'The DVREN biometric lock screen.', second: 'security', secondAlt: 'Security settings for app lock, protected exports and device passcode fallback.' },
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
