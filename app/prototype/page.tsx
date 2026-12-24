import { findRecordings } from '@/components/showcase/recordings'
import '../showcase.css'
import Varifocal, { RecordingProvider } from '@/components/showcase/Varifocal'

export const metadata = {
  title: 'DVR Extraction Notes | The Varifocal',
  robots: { index: false, follow: false },
}

/**
 * Keeps previously shared prototype links working, and is where the tour can
 * be judged at the size the new catalog will have: `/prototype?features=24`.
 */
export default async function Prototype({ searchParams }: { searchParams: Promise<{ features?: string }> }) {
  const { features } = await searchParams
  const count = Math.min(40, Math.max(0, Number(features) || 0))
  return (
    <div className="dvren-showcase">
      <RecordingProvider clips={findRecordings()}>
        <Varifocal features={count || undefined} />
      </RecordingProvider>
    </div>
  )
}
