import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { allChapters } from './catalog'

const onDisk = (path: string) => existsSync(join(process.cwd(), 'public', path))

/**
 * Resolved once at page generation, so the page only ever asks for clips that
 * exist: no failed requests and no speculative decoders. A dedicated capture in
 * `showcase/screens` wins over the bundled sample of the same name.
 */
export function findRecordings(hasFile: (path: string) => boolean = onDisk) {
  const pick = (name: string) => [`showcase/screens/${name}.mp4`, `showcase/samples/${name}.mp4`].find(hasFile)
  const clips: Record<string, string> = {}
  for (const chapter of allChapters()) {
    const match = pick(chapter.slug)
    if (match) clips[chapter.slug] = '/' + match
  }
  const walkthrough = pick('walkthrough')
  const poster = ['showcase/screens/walkthrough.webp', 'showcase/samples/walkthrough.webp'].find(hasFile)
  return { clips, walkthrough: walkthrough && '/' + walkthrough, poster: poster && '/' + poster }
}
