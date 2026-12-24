'use client'

import { useEffect, useRef, useState } from 'react'

export type Screen = { key: string; poster: string; alt: string; clip?: string }

type Props = {
  current: Screen
  /** Fetched ahead so the next crossfade starts on a decoded frame. */
  next?: Screen
  /** Pinned in the moving tour. The static page gives every article its own handset. */
  pinned?: boolean
  playing?: boolean
}

const FADE = 520

/**
 * One handset whose screen is a short stack: the clip in view, the one it
 * replaced while the two cross, and the next one decoding out of sight.
 * Layers are keyed by clip, so a clip that moves from "next" to "current"
 * keeps its decoder and its frame.
 */
export function Phone({ current, next, pinned = false, playing = true }: Props) {
  const [previous, setPrevious] = useState<Screen>()
  const shown = useRef(current)

  useEffect(() => {
    if (shown.current.key === current.key) return
    setPrevious(shown.current)
    shown.current = current
    const timer = window.setTimeout(() => setPrevious(undefined), FADE)
    return () => clearTimeout(timer)
  }, [current])

  const layers: { screen: Screen; role: 'current' | 'previous' | 'next' }[] = [{ screen: current, role: 'current' }]
  if (previous && previous.key !== current.key) layers.push({ screen: previous, role: 'previous' })
  if (next && !layers.some(layer => layer.screen.key === next.key)) layers.push({ screen: next, role: 'next' })

  return <div className="vf-phone" data-phone="" data-pinned={pinned}>
    <div className="vf-tilt">
      <div className="vf-device">
        <i className="vf-back" /><i className="vf-rail" />
        <i className="vf-side"><i /><i /><i /><i /></i>
        <div className="vf-bezel">
          <div className="vf-display">
            {layers.map(({ screen, role }) =>
              <Layer key={screen.key} screen={screen} role={role} pinned={pinned} playing={playing} />)}
          </div>
        </div>
      </div>
    </div>
  </div>
}

function Layer({ screen, role, pinned, playing }: { screen: Screen; role: 'current' | 'previous' | 'next'; pinned: boolean; playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const [started, setStarted] = useState(false)
  const run = pinned && playing && role === 'current'

  useEffect(() => {
    const element = video.current
    if (!element) return
    const sync = () => {
      // A power-saving browser can decline autoplay. The poster stays up.
      if (run && !document.hidden) void element.play().catch(() => {})
      else element.pause()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      element.pause()
    }
  }, [run, failed])

  return <div className="vf-layer" data-screen={screen.key} data-role={role} aria-hidden={role !== 'current'}>
    <img src={screen.poster} alt={role === 'current' ? screen.alt : ''} width={603} height={1311}
      loading={pinned ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    {screen.clip && !failed && <video ref={video} src={screen.clip} muted loop playsInline
      aria-hidden={pinned} aria-label={pinned ? undefined : 'Screen recording of ' + screen.alt} controls={!pinned}
      poster={pinned ? undefined : screen.poster}
      preload={!pinned ? 'none' : role === 'next' ? 'metadata' : 'auto'}
      data-started={started || !pinned}
      onPlaying={() => setStarted(true)} onError={() => setFailed(true)} />}
  </div>
}
