import { findRecordings } from '@/components/showcase/recordings'
import './showcase.css'
import Showcase from '@/components/showcase/Showcase'
import { siteConfig } from '@/lib/site-config'

export const metadata = {
  title: `${siteConfig.name} | From request to report`,
  description: siteConfig.description,
}

type HomeProps = { searchParams: Promise<{ features?: string }> }

/** `/?features=final` shows only the chapters with final copy, to check the tour at today's count. */
export default async function Home({ searchParams }: HomeProps) {
  const { features } = await searchParams
  const { clips, walkthrough, poster } = findRecordings()
  return (
    <div className="dvren-showcase">
      <Showcase clips={clips} walkthrough={walkthrough} poster={poster} only={features === 'final' ? 'final' : 'all'} />
    </div>
  )
}
