'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type Clips = Readonly<Record<string, string>>
const Recordings = createContext<Clips>({})

export function RecordingProvider({ clips, children }: { clips: Clips; children: ReactNode }) {
  return <Recordings.Provider value={clips}>{children}</Recordings.Provider>
}

/**
 * Only the current handset can decode a recording. Keep the poster visible
 * until playback actually starts. The enlarged view gives the visitor the
 * full recording with native controls, including under reduced motion.
 */
export function FeatureRecording({ slug, controls = false }: { slug: string; controls?: boolean }) {
  const src = useContext(Recordings)[slug]
  return src ? <Clip key={src} src={src} controls={controls} /> : null
}

function Clip({ src, controls }: { src: string; controls: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video || failed) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    const sync = () => {
      if (!inView || document.hidden || (!controls && reduced.matches)) {
        video.pause()
        if (!controls) setVisible(false)
      } else if (!controls && video.currentTime < 4.7 && !video.ended) {
        // The enlarged screen remains playable if the browser blocks autoplay.
        void video.play().catch(() => {})
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.4
      sync()
    }, { threshold: [0, 0.4] })
    observer.observe(video)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      video.pause()
    }
  }, [controls, failed])

  if (failed) return null
  return (
    <video
      ref={ref}
      src={src}
      aria-hidden={controls ? undefined : true}
      aria-label={controls ? 'Feature screen recording' : undefined}
      controls={controls}
      muted
      playsInline
      preload={controls ? 'metadata' : 'none'}
      onError={() => setFailed(true)}
      onPlaying={() => setVisible(true)}
      onTimeUpdate={(e) => {
        // Limit unprompted motion. The complete recording plays on demand.
        if (!controls && e.currentTarget.currentTime >= 4.7) e.currentTarget.pause()
      }}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 3,
        borderRadius: 'inherit', objectFit: 'contain', backgroundColor: '#050709',
        opacity: controls || visible ? 1 : 0, pointerEvents: controls ? 'auto' : 'none',
      }}
    />
  )
}
