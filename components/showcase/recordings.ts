import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { getAllFeatures } from '@/lib/content/features'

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
  for (const feature of getAllFeatures()) {
    const candidates = [`showcase/screens/${feature.slug}.mp4`, ...feature.rows.map(row => row.media), `showcase/samples/${feature.slug}.mp4`]
    const match = candidates.find((file): file is string => Boolean(file && hasFile(file)))
    if (match) clips[feature.slug] = '/' + match
  }
  return clips
}
