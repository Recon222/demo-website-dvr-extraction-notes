import { useEffect, useRef, useState } from 'react'
import { Slug, number } from './story'
import { Icon } from './Icons'
import waves from './waveforms.json'

const format = (s: number) => Math.floor(s / 60) + ':' + number(Math.floor(s % 60))
type Status = 'idle' | 'pending' | 'playing' | 'paused' | 'ended' | 'error'

export function Voice({ slug, onRead }: { slug: Slug, onRead: () => void }) {
  const audio = useRef<HTMLAudioElement>(null)
  const enabled = useRef(false)
  const ticket = useRef(0)
  const [status, setStatus] = useState<Status>('idle')
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [optedIn, setOptedIn] = useState(false)

  function play(restart = false) {
    const player = audio.current
    if (!player) return
    const id = ++ticket.current
    setOptedIn(true)
    enabled.current = true
    if (player.dataset.slug !== slug || player.error) {
      player.dataset.slug = slug
      player.src = '/showcase/audio/' + slug + '.mp3'
    } else {
      if (restart) player.currentTime = 0
      if (isFinite(player.duration)) setLength(player.duration)
    }
    setStatus('pending')
    player.play().then(() => {
      if (ticket.current === id) setStatus('playing')
    }).catch((error) => {
      if (ticket.current !== id) return
      if (error.name === 'NotAllowedError') {
        enabled.current = false
        setStatus('paused')
      } else {
        setStatus('error')
      }
    })
  }

  function pause() {
    ticket.current++
    enabled.current = false
    audio.current?.pause()
    setStatus('paused')
  }

  useEffect(() => {
    ticket.current++
    const player = audio.current!
    player.pause()
    setTime(0)
    setLength(0)
    if (player.dataset.slug !== slug) player.dataset.slug = ''
    setStatus(enabled.current ? 'pending' : 'idle')
    if (!enabled.current) return

    // A fast swipe can pass through several chapters. Wait for the user to land.
    const id = ticket.current
    let timer: number
    const settle = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        window.removeEventListener('scroll', settle)
        if (enabled.current && ticket.current === id) play(true)
      }, 285)
    }
    settle()
    window.addEventListener('scroll', settle, {passive: true})
    return () => {
      window.removeEventListener('scroll', settle)
      window.clearTimeout(timer)
    }
    // play reads only this chapter and refs.
  }, [slug])

  useEffect(() => {
    const hidden = () => { if (document.hidden && enabled.current) pause() }
    document.addEventListener('visibilitychange', hidden)
    return () => document.removeEventListener('visibilitychange', hidden)
  }, [])

  const playing = status === 'playing' || status === 'pending'
  const unavailable = status === 'error'
  function silence() {
    pause()
    const player = audio.current
    if (player && !player.error) player.currentTime = 0
    setTime(0)
    setOptedIn(false)
    setStatus('idle')
  }

  const bars = waves[slug]
  const simple = !optedIn && slug === 'intro'
  const progress = length > 0 ? time / length : 0
  const label = playing ? 'Pause narration' : unavailable ? 'Retry narration' : status === 'ended' ? 'Replay narration' : 'Play narration'
  return (
    <div className="ns-voice" data-simple={simple} role="group" aria-label="Optional chapter narration">
      <audio
        ref={audio} preload="none"
        onLoadedMetadata={e => {
          const el = e.currentTarget
          if (el.dataset.slug === slug && isFinite(el.duration)) setLength(el.duration)
        }}
        onTimeUpdate={e => {
          const el = e.currentTarget
          if (el.dataset.slug === slug) setTime(el.currentTime)
        }}
        onEnded={() => setStatus('ended')}
        onError={e => {
          if (e.currentTarget.dataset.slug === slug) setStatus('error')
        }}
      />
      <button type="button" className="ns-toggle" onClick={() => playing ? pause() : play()} aria-label={simple ? 'Hear the walkthrough' : label}>
        <span className="ns-play">
          <svg viewBox="0 0 28 28" fill="currentColor" width="48%" height="48%" aria-hidden>
            <path d={playing ? 'M7 5H12V23H7ZM16 5H21V23H16Z' : 'M7 3 24 14 7 25Z'}/>
          </svg>
        </span>
        {simple && <span>Hear the walkthrough<small>Optional narration</small></span>}
      </button>
      {!simple && <>
        {!unavailable && <div className="ns-wave" aria-hidden={!length}>
          {bars.map((height, i) => <i key={i} style={{height: 4 + 23 * height, background: i / bars.length < progress ? '#ffb26b' : undefined}}/>)}
          <input type="range" min={0} step={.1} max={length} value={Math.min(length, time)} disabled={!length}
            aria-label="Narration position" aria-valuetext={format(time)}
            onChange={e => { if (audio.current) { audio.current.currentTime = +e.target.value; setTime(+e.target.value) } }}/>
        </div>}
        <span className="ns-duration" role="status" aria-live="off">
          {unavailable ? 'Audio unavailable' : length > 0 ? format(time) + ' / ' + format(length) : playing ? 'Loading…' : 'Narration'}
        </span>
        <button type="button" onClick={() => play(true)} aria-label="Replay" className="ns-replay">
          <Icon name="replay" size={18}/><span>Replay</span>
        </button>
        {optedIn && <button type="button" onClick={silence} aria-label="Turn off narration" title="Turn off narration" className="ns-off">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/>
          </svg>
        </button>}
      </>}
      <button type="button" onClick={onRead} className="ns-read">Transcript</button>
    </div>
  )
}
