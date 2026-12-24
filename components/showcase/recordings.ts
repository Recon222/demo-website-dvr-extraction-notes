import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { getAllFeatures } from '@/lib/content/features'
import { chapters } from './chapters'

/** The clip that plays beside the hero before the tour starts. */
export const WALKTHROUGH = 'walkthrough'

/**
 * Resolve at page generation. No failed HTTP probes or speculative decoders.
 * A dedicated clip in `showcase/screens` wins, then a clip from the feature
 * catalog, then the bundled sample.
 */
export function findRecordings(hasFile = (path: string) => existsSync(join(process.cwd(), 'public', path))) {
  const clips: Record<string, string> = {}
  const walkthrough = `showcase/screens/${WALKTHROUGH}.mp4`
  if (hasFile(walkthrough)) clips[WALKTHROUGH] = '/' + walkthrough
  const rows = Object.fromEntries(getAllFeatures().map(feature => [feature.slug, feature.rows.map(row => row.media)]))
  for (const { slug } of chapters) {
    const candidates = [`showcase/screens/${slug}.mp4`, ...(rows[slug] ?? []), `showcase/samples/${slug}.mp4`]
    const match = candidates.find((file): file is string => Boolean(file && hasFile(file)))
    if (match) clips[slug] = '/' + match
  }
  return clips
}

/** The poster names that exist, so a missing capture becomes a slate and not a broken image. */
export function findPosters(list = () => readdirSync(join(process.cwd(), 'public', 'showcase', 'screens'))) {
  return list().filter(file => file.endsWith('.webp')).map(file => file.slice(0, -5))
}
