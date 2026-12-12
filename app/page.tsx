import { RecordingProvider } from '@/components/showcase/FeatureRecording'
import { findRecordings } from '@/components/showcase/recordings'
import './showcase.css'
import Showcase from '@/components/showcase/Showcase'
import { siteConfig } from '@/lib/site-config'

export const metadata = {
  title: `${siteConfig.name} | The Calibrator`,
  description: siteConfig.description,
}

export default function Home() {
  return (
    <div className="dvren-showcase">
      <RecordingProvider clips={findRecordings()}>
        <Showcase />
      </RecordingProvider>
    </div>
  )
}
