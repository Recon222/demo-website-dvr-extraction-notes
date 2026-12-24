'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import scripts from './narration.json'
import waves from './waveforms.json'

type Status = 'off' | 'waiting' | 'playing' | 'paused' | 'ended' | 'retry'
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

export const narrated = (slug: string): slug is keyof typeof scripts => slug in scripts

/**
 * One audio element for the whole tour. It follows the stop in view once the
 * visitor has asked to listen. A stop with no recording shows no control and
 * leaves the voice off until the next stop that has one.
 */
export function Narration({ slug }: { slug: string }) {
  const sound = useRef<HTMLAudioElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const options = useRef<HTMLButtonElement>(null)
  const follow = useRef(false)
  const request = useRef(0)
  const [status, setStatus] = useState<Status>('off')
  const [open, setOpen] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const available = narrated(slug)
  const playing = status === 'playing' || status === 'waiting'
  const bars: number[] = (waves as Record<string, number[]>)[slug] ?? []

  const play = useCallback((restart: boolean) => {
    const audio = sound.current
    if (!audio || document.hidden || !narrated(slug)) return
    const ticket = ++request.current
    const changed = audio.dataset.chapter !== slug || !!audio.error
    if (changed) {
      audio.dataset.chapter = slug
      audio.src = '/showcase/audio/' + slug + '.mp3'
    } else if (restart || audio.ended) audio.currentTime = 0
    follow.current = true
    setStatus('waiting')
    // Call play directly from the first tap so mobile browsers can grant sound.
    audio.play().then(() => {
      if (ticket === request.current) setStatus('playing')
    }).catch(() => {
      if (ticket === request.current) setStatus('retry')
    })
  }, [slug])

  const pause = useCallback(() => {
    request.current++
    follow.current = false
    sound.current?.pause()
    setStatus('paused')
  }, [])

  useEffect(() => {
    const audio = sound.current!
    const ticket = ++request.current
    audio.pause()
    setTime(0)
    setDuration(0)
    setOpen(false)
    setStatus(follow.current && narrated(slug) ? 'waiting' : 'off')
    // Skip the stops passed during a fling and start once the scroll settles.
    let timer = 0
    const settle = () => {
      clearTimeout(timer)
      if (!follow.current || ticket !== request.current) return
      timer = window.setTimeout(() => {
        if (ticket === request.current && follow.current) play(true)
      }, 240)
    }
    settle()
    window.addEventListener('scroll', settle, { passive: true })
    const hidden = () => {
      if (document.hidden && follow.current) pause()
    }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      clearTimeout(timer)
      request.current++
      window.removeEventListener('scroll', settle)
      document.removeEventListener('visibilitychange', hidden)
      audio.pause()
    }
  }, [slug, play, pause])

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!dock.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      options.current?.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])

  const replay = status === 'ended' || status === 'retry' || status === 'off'
  const label = playing ? 'Pause narration' : status === 'ended' ? 'Replay narration'
    : status === 'retry' ? 'Retry narration' : status === 'paused' ? 'Resume narration' : 'Listen to the walkthrough'

  return <div className="vf-audio" ref={dock} data-status={status} hidden={!available}
    role="group" aria-label="Narration">
    <audio ref={sound} preload="none"
      onDurationChange={e => {
        const a = e.currentTarget
        if (a.dataset.chapter === slug && Number.isFinite(a.duration)) setDuration(a.duration)
      }}
      onTimeUpdate={e => { if (e.currentTarget.dataset.chapter === slug) setTime(e.currentTarget.currentTime) }}
      onEnded={e => { if (e.currentTarget.dataset.chapter === slug) setStatus('ended') }}
      onError={e => { if (e.currentTarget.dataset.chapter === slug) setStatus('retry') }}
    />
    <button type="button" className="vf-listen" aria-label={label} title={label}
      onClick={() => playing ? pause() : play(replay)}>
      <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
        {playing ? <path d="M4 3h4v14H4zm8 0h4v14h-4z" /> : <path d="M5 2.8v14.4L17 10z" />}
      </svg>
      {status === 'off' || status === 'retry' || status === 'ended' ?
        <span>{status === 'off' ? 'Listen' : status === 'retry' ? 'Retry' : 'Replay'}</span> :
        <span className="vf-wave" aria-hidden>{bars.map((v, i) => <i key={i}
          style={{ height: 3 + v * 15, color: duration && i / bars.length < time / duration ? 'var(--accent)' : undefined }} />)}</span>}
    </button>
    <button ref={options} type="button" className="vf-options" aria-label="Narration transcript and controls"
      aria-expanded={open} aria-controls="vf-audio-info" onClick={() => setOpen(!open)}>
      <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden fill="currentColor">
        <circle cx="3" cy="9" r="1.45" /><circle cx="9" cy="9" r="1.45" /><circle cx="15" cy="9" r="1.45" />
      </svg>
    </button>
    <div id="vf-audio-info" hidden={!open}>
      <div className="vf-kicker">Narration</div>
      <p>{available ? scripts[slug] : ''}</p>
      {status === 'retry' && <p role="status">Audio unavailable. Tap Retry to play again.</p>}
      {duration > 0 && <label>
        <span>{clock(time)}</span>
        <input aria-label="Narration position" type="range" min="0" max={duration} step="0.05"
          value={Math.min(time, duration)} onChange={e => {
            sound.current!.currentTime = e.target.valueAsNumber
            setTime(e.target.valueAsNumber)
            if (status === 'ended') setStatus('paused')
          }} />
        <span>{clock(duration)}</span>
      </label>}
      <div className="vf-audio-keys">
        <button type="button" onClick={() => play(true)}>Play from start</button>
        {status !== 'off' && <button type="button" onClick={() => {
          request.current++
          follow.current = false
          sound.current!.pause()
          setStatus('off')
          setDuration(0)
          setOpen(false)
          options.current?.focus({ preventScroll: true })
        }}>Audio off</button>}
      </div>
    </div>
  </div>
}
