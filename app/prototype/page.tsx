import { RecordingProvider } from '@/components/showcase/FeatureRecording'
import { findRecordings } from '@/components/showcase/recordings'
import '../showcase.css'
import Showcase from '@/components/showcase/Showcase'

export const metadata = {
  title: 'DVR Extraction Notes | The Watch at 24 channels',
  robots: { index: false, follow: false },
}

/** The homepage at the size the catalog is expected to reach, padded with marked placeholders. */
export default function Prototype() {
  return (
    <div className="dvren-showcase">
      <RecordingProvider clips={findRecordings()}>
        <Showcase full />
      </RecordingProvider>
    </div>
  )
}
