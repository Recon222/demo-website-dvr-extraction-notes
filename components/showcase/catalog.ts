import { chapters, number, type Chapter } from './chapters'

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

const plan: [id: string, title: string, line: string, slugs: string[]][] = [
  ['request', 'The request', 'Open the case and read the request in before you leave the office.', ['cases-locations', 'import']],
  ['on-scene', 'On scene', 'Work the site: who helped, where the cameras are, what the recorder clock says.', ['notes', 'location', 'time-calibration', 'evidence-capture']],
  ['report', 'The report', 'Turn the visit into notes, a map and a package you can hand over.', ['reports', 'map', 'secure-export']],
  ['setup', 'Your setup', 'Match your unit\u2019s forms and keep the case on your phone.', ['settings', 'on-device']],
]

export function build(groups: Group[]): Catalog {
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

const bySlug = Object.fromEntries(chapters.map(chapter => [chapter.slug, chapter]))
const groups: Group[] = plan.map(([id, title, line, slugs]) => ({ id, title, line, features: slugs.map(slug => bySlug[slug]) }))

/** The homepage catalog. */
export const site = build(groups)

/**
 * The same page at the size the catalog is expected to reach: 24 features in
 * five groups. The extra channels are marked placeholders that borrow a real
 * screen, so the layout can be judged before the copy exists.
 */
export const padded = build((() => {
  const sizes = [4, 6, 5, 5, 4]
  const titles = [...plan.map(row => row.slice(0, 3) as [string, string, string]), ['after', 'After the visit', 'Placeholder group for features that are still being catalogued.'] as [string, string, string]]
  const pool = [...chapters]
  let made = 0
  return titles.map(([id, title, line], g) => {
    const features: Chapter[] = []
    while (features.length < sizes[g]) {
      const real = pool.shift()
      if (real) features.push(real)
      else {
        const donor = chapters[made % chapters.length]
        made++
        features.push({
          ...donor,
          slug: 'placeholder-' + made,
          image: donor.image ?? donor.slug,
          label: 'Placeholder ' + number(made),
          title: 'Feature\nto come.',
          copy: 'Placeholder copy. This channel stands in for a feature that is still being catalogued from the app.',
          short: 'Placeholder for a feature that is still being catalogued.',
        })
      }
    }
    return { id, title, line, features }
  })
})())
