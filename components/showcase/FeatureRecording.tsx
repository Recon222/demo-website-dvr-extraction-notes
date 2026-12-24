'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

type Clips = Readonly<Record<string, string>>
type Media = { clips: Clips; posters: ReadonlySet<string> }
const Recordings = createContext<Media>({ clips: {}, posters: new Set() })

export function RecordingProvider({ clips, posters = [], children }: { clips: Clips; posters?: readonly string[]; children: ReactNode }) {
  const media = useMemo(() => ({ clips, posters: new Set(posters) }), [clips, posters])
  return <Recordings.Provider value={media}>{children}</Recordings.Provider>
}

/** Resolves a poster name to its path, or to nothing when that capture does not exist yet. */
export function usePosters() {
  const { posters } = useContext(Recordings)
  return (name: string) => posters.has(name) ? '/showcase/screens/' + name + '.webp' : undefined
}

type Props = { slug: string; expanded?: boolean; staticView?: boolean; loop?: boolean }

/** Fetch the head of the next clip so the change of channel does not wait on the network. */
export function NextRecording({ slug }: { slug?: string }) {
  const src = useContext(Recordings).clips[slug ?? '']
  return src ? <video key={src} src={src} muted playsInline preload="metadata" hidden aria-hidden="true" /> : null
}

/** Key only on the source. Changing the phone's geometry never replaces its decoder. */
export function FeatureRecording({ slug, expanded = false, staticView = false, loop = false }: Props) {
  const src = useContext(Recordings).clips[slug]
  return src ? <Clip key={src} src={src} expanded={expanded} staticView={staticView} loop={loop} /> : null
}

function Clip({ src, expanded, staticView, loop }: { src: string; expanded: boolean; staticView: boolean; loop: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video || failed) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let resume = false
    let timeout = 0
    let pending = !staticView && !reduced.matches
    const schedule = () => {
      clearTimeout(timeout)
      if (document.hidden || (!pending && !resume)) return
      timeout = window.setTimeout(() => {
        if (document.hidden || video.ended) return
        // When the tour is armed the narration controller starts the pair
        // in the same event, after the visitor settles on this chapter.
        if (video.closest('.cal')?.querySelector('.cal-audio[data-status="waiting"]')) return
        pending = resume = false
        // A power-saving browser can decline autoplay. The enlarged view
        // exposes native play and seek even when no frame has played yet.
        void video.play().catch(() => {})
      }, resume ? 0 : 220)
    }
    const visibility = () => {
      if (!document.hidden) return schedule()
      resume = !video.paused && !video.ended
      clearTimeout(timeout)
      video.pause()
    }
    const explicitPlay = () => {
      pending = resume = false
      clearTimeout(timeout)
    }
    const motion = () => {
      if (reduced.matches) {
        explicitPlay()
        video.pause()
      }
    }
    // Only the selected chapter owns a video. During a zoom even a transient
    // intersection change must not be treated as leaving that chapter.
    video.addEventListener('play', explicitPlay)
    document.addEventListener('visibilitychange', visibility)
    reduced.addEventListener('change', motion)
    window.addEventListener('scroll', schedule, { passive: true })
    schedule()
    return () => {
      clearTimeout(timeout)
      video.removeEventListener('play', explicitPlay)
      document.removeEventListener('visibilitychange', visibility)
      reduced.removeEventListener('change', motion)
      window.removeEventListener('scroll', schedule)
      video.pause()
    }
  }, [failed, staticView])

  if (failed) return null
  return <video
    ref={ref}
    src={src}
    aria-hidden={!expanded}
    aria-label={expanded ? 'Feature screen recording' : undefined}
    controls={expanded}
    data-static={staticView ? "" : undefined}
    muted playsInline loop={loop}
    preload={expanded ? 'metadata' : 'auto'}
    onError={() => setFailed(true)}
    onPlaying={() => setStarted(true)}
    onSeeked={() => setStarted(true)}
    style={{
      position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 3,
      borderRadius: 'inherit', objectFit: 'contain', backgroundColor: started ? '#050709' : 'transparent',
      opacity: expanded || started ? 1 : 0, transition: 'opacity .35s ease-out', pointerEvents: expanded ? 'auto' : 'none',
    }}
  />
}
