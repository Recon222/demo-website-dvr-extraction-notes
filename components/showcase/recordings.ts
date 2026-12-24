import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { getAllFeatures } from '@/lib/content/features'
import { buildGroups } from './catalog'

/** Resolve at page generation. No failed HTTP probes or speculative decoders. */
export function findRecordings(hasFile = (path: string) => existsSync(join(process.cwd(), 'public', path))) {
  const clips: Record<string, string> = {}
  for (const feature of getAllFeatures()) {
    const candidates = [`showcase/screens/${feature.slug}.mp4`, ...feature.rows.map(row => row.media), `showcase/samples/${feature.slug}.mp4`]
    const match = candidates.find((file): file is string => Boolean(file && hasFile(file)))
    if (match) clips[feature.slug] = '/' + match
  }
  // Features that exist only in the homepage catalog have a dedicated clip or none.
  for (const { slug } of buildGroups().flatMap(group => group.features)) {
    if (!clips[slug] && hasFile(`showcase/screens/${slug}.mp4`)) clips[slug] = `/showcase/screens/${slug}.mp4`
  }
  // The landing clip has no catalog entry. Without it the hero keeps its poster.
  if (hasFile('showcase/screens/walkthrough.mp4')) clips.walkthrough = '/showcase/screens/walkthrough.mp4'
  return clips
}
