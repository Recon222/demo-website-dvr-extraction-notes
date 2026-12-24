import { RecordingProvider } from '@/components/showcase/FeatureRecording'
import { findPosters, findRecordings } from '@/components/showcase/recordings'
import './showcase.css'
import Showcase from '@/components/showcase/Showcase'
import { siteConfig } from '@/lib/site-config'

export const metadata = {
  title: `${siteConfig.name} | The Watch`,
  description: siteConfig.description,
}

export default function Home() {
  return (
    <div className="dvren-showcase">
      <RecordingProvider clips={findRecordings()} posters={findPosters()}>
        <Showcase />
      </RecordingProvider>
    </div>
  )
}
