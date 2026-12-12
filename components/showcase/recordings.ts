import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { getAllFeatures } from '@/lib/content/features'

/** Resolve at page generation. No failed HTTP probes or speculative decoders. */
export function findRecordings(hasFile = (path: string) => existsSync(join(process.cwd(), 'public', path))) {
  const clips: Record<string, string> = {}
  for (const feature of getAllFeatures()) {
    const candidates = [`showcase/screens/${feature.slug}.mp4`, ...feature.rows.map(row => row.media), `showcase/samples/${feature.slug}.mp4`]
    const match = candidates.find((file): file is string => Boolean(file && hasFile(file)))
    if (match) clips[feature.slug] = '/' + match
  }
  return clips
}
