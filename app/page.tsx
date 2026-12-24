import { findRecordings } from '@/components/showcase/recordings'
import './showcase.css'
import Varifocal, { RecordingProvider } from '@/components/showcase/Varifocal'
import { siteConfig } from '@/lib/site-config'

export const metadata = {
  title: `${siteConfig.name} | The Varifocal`,
  description: siteConfig.description,
}

export default function Home() {
  return (
    <div className="dvren-showcase">
      <RecordingProvider clips={findRecordings()}>
        <Varifocal />
      </RecordingProvider>
    </div>
  )
}
