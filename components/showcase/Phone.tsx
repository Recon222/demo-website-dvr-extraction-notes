'use client'

import { useEffect, useRef, useState } from 'react'
import { screenPath, type Chapter } from './catalog'

type Clips = Record<string, string>

type PhoneProps = {
  /** The chapter on screen. While the walkthrough plays it waits underneath. */
  chapter: Chapter
  /** True on the landing stop: the full walkthrough is on screen. */
  walking: boolean
  /** The chapter after it: its clip is fetched ahead, and only that one. */
  upcoming?: Chapter
  clips: Clips
  walkthrough?: string
  /** Still shown before the walkthrough plays, and instead of it when it cannot. */
  poster?: string
  /** False while the phone is off screen or motion is reduced: nothing plays. */
  playing: boolean
}

/** A silent clip over its poster. If the clip cannot play, the poster stays. */
function Clip({ src, poster, alt, active, manual }: { src?: string; poster: string; alt: string; active: boolean; manual?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!active) {
      el.pause()
      return
    }
    // Autoplay can be refused (data saver, low power). The poster is the fallback.
    el.play()?.catch(() => {})
  }, [active, src, failed])

  return <>
    <img src={poster} alt={alt} width={804} height={1748} draggable={false}
      onError={event => { event.currentTarget.style.visibility = 'hidden' }} />
    {src && !failed && <video ref={video} src={src} muted loop playsInline preload={manual ? 'none' : active ? 'auto' : 'metadata'}
      {...(manual ? { controls: true, poster, 'aria-label': alt, 'data-manual': '' } : { 'aria-hidden': true, tabIndex: -1 })} data-started={started}
      onPlaying={() => setStarted(true)} onError={() => setFailed(true)} />}
  </>
}

/**
 * The screen for a feature that has not been recorded yet: its name and the
 * shots its recording should show, drawn as a slate. Never another feature's screen.
 */
/** A shot from the catalog, without the app's route syntax: the view named in brackets, or the last part of the path. */
function shotName(shot: string) {
  const view = shot.match(/\(([^()]+)\)\s*$/)
  const text = view ? view[1] : shot.split(/[>/]/).pop()!.replace(/[-_]/g, ' ').replace(/[[\]()]/g, '').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function Pending({ chapter }: { chapter: Chapter }) {
  return <div className="pb-pending" role="img" aria-label={`${chapter.label}: screen recording to come.`}>
    <p><i />Recording to come</p>
    <strong>{chapter.label}</strong>
    <ol>{chapter.shots.slice(0, 4).map((shot, i) => <li key={shot}><i>{String(i + 1).padStart(2, '0')}</i>{shotName(shot)}</li>)}</ol>
  </div>
}

/**
 * One handset for the whole page. The walkthrough sits on top and is slid away
 * by the scroll (the stage sets `--wipe`). Beneath it the chapter screens
 * crossfade: the incoming screen fades in over the outgoing one, which is only
 * removed once it is covered, so the display never cuts to black.
 */
export function Phone({ chapter, walking, upcoming, clips, walkthrough, poster, playing }: PhoneProps) {
  const [layers, setLayers] = useState<Chapter[]>([chapter])
  const top = layers[layers.length - 1]

  useEffect(() => {
    setLayers(current => current[current.length - 1]?.slug === chapter.slug
      ? current
      : [...current.filter(layer => layer.slug !== chapter.slug).slice(-1), chapter])
  }, [chapter])

  return <div className="pb-phone" data-phone="">
    <div className="pb-device">
      <i className="pb-keys" aria-hidden="true" />
      <div className="pb-screen">
        {layers.map(layer => <div className="pb-layer" key={layer.slug} data-top={layer === top}
          onAnimationEnd={() => setLayers(current => current.length > 1 && current[current.length - 1] === layer ? [layer] : current)}>
          {layer.captured || clips[layer.slug]
            ? <Clip src={clips[layer.slug]} poster={screenPath(layer)} alt={layer === top ? layer.alt : ''}
              active={playing && layer === top && !walking} manual={!playing} />
            : <Pending chapter={layer} />}
        </div>)}
        {upcoming && clips[upcoming.slug] && upcoming.slug !== top?.slug &&
          <video className="pb-ahead" key={upcoming.slug} src={clips[upcoming.slug]} muted playsInline preload="auto"
            aria-hidden="true" tabIndex={-1} />}
        <div className="pb-layer pb-walk" data-top="true" inert={!walking}>
          <Clip src={walkthrough} poster={poster ?? '/showcase/screens/cases-locations.webp'}
            alt="A walkthrough of DVREN: opening a case, taking notes on site, checking the DVR clock and exporting the report."
            active={playing && walking} manual={!playing} />
        </div>
        <i className="pb-filter" aria-hidden="true" />
      </div>
    </div>
  </div>
}
