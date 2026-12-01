import { existsSync } from 'node:fs'
import path from 'node:path'

import type { Metadata } from 'next'

import { ScrollStory } from '@/components/prototype/scroll-story'
import { buildStory } from '@/components/prototype/story'
import { getAllFeatures } from '@/lib/content/features'

export const metadata: Metadata = {
  title: 'Prototype: one-scroll site with a pinned 3D phone',
  robots: { index: false, follow: false },
}

// The owner's hero copy, verbatim from the current hero.
const HERO_LINES = ['DVR Extractions', 'From Request to Report'] as const
const HERO_SUB =
  'Organized, efficient, accurate, secure and private creation and management of CCTV extraction documentation and supporting media, from initial request to court-ready disclosure.'

/**
 * PROTOTYPE. Question: does a single pinned 3D phone, playing each feature's recording
 * as its copy lands, make the site work as one long scroll? See
 * components/prototype/story.ts.
 */
export default function PrototypePage() {
  const publicDir = path.join(process.cwd(), 'public')
  const story = buildStory(getAllFeatures(), (p) => existsSync(path.join(publicDir, p)))
  return <ScrollStory story={story} heroLines={HERO_LINES} heroSub={HERO_SUB} />
}
