'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import scripts from './narration.json'
import waves from './waveforms.json'
import './narration.css'

type Status = 'off' | 'waiting' | 'playing' | 'paused' | 'ended' | 'retry'
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

/** One audio element for the whole tour. The expanded state affects layout only. */
export function Narration({ slug, expanded }: { slug: string; expanded: boolean }) {
  const sound = useRef<HTMLAudioElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const options = useRef<HTMLButtonElement>(null)
  const follow = useRef(false)
  const request = useRef(0)
  const [status, setStatus] = useState<Status>('off')
  const [open, setOpen] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const playing = status === 'playing' || status === 'waiting'
  const key = slug as keyof typeof scripts
  // Only features are narrated. On any other stop the control steps aside.
  const silent = !(slug in scripts)
  const bars: number[] = (waves as Record<string, number[]>)[key] ?? []
  const screen = useCallback(() => dock.current?.closest('.cal')?.querySelector<HTMLVideoElement>(
    '[data-screen="' + slug + '"] video'
  ), [slug])

  const play = useCallback((restart: boolean) => {
    const audio = sound.current
    if (!audio || document.hidden || silent) return
    const ticket = ++request.current
    const changed = audio.dataset.chapter !== slug || !!audio.error
    if (changed) {
      audio.dataset.chapter = slug
      audio.src = '/showcase/audio/' + slug + '.mp3'
    } else if (restart || audio.ended) audio.currentTime = 0
    follow.current = true
    setStatus('waiting')
    const video = screen()
    if (video && !video.hasAttribute('data-static')) {
      if (video.currentTime > 0 && (restart || changed || video.ended)) video.currentTime = 0
      if (video.paused) void video.play().catch(() => {})
    }
    // Call play directly from the first tap so mobile browsers can grant sound.
    audio.play().then(() => {
      if (ticket === request.current) setStatus('playing')
    }).catch(() => {
      if (ticket === request.current) setStatus('retry')
    })
  }, [slug, screen, silent])

  const pause = useCallback(() => {
    request.current++
    follow.current = false
    sound.current?.pause()
    screen()?.pause()
    setStatus('paused')
  }, [screen])

  useEffect(() => {
    const audio = sound.current!
    const ticket = ++request.current
    audio.pause()
    setTime(0)
    setDuration(0)
    setStatus(follow.current ? 'waiting' : 'off')
    // Skip chapters passed during a fling. A programmatic jump back to the
    // last played chapter still starts at its beginning.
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
    // Honour a deliberate scrub in the enlarged native player. A small
    // decoder correction above will already be at the narration's time.
    const parent = dock.current!.closest('.cal')!
    const seek = (event: Event) => {
      const video = screen()
      if (!video || event.target !== video || !video.controls || !follow.current ||
          audio.dataset.chapter !== slug || !Number.isFinite(audio.duration)) return
      if (Math.abs(video.currentTime - audio.currentTime) > 0.35) {
        audio.currentTime = Math.min(video.currentTime, audio.duration)
      }
    }
    parent.addEventListener('seeking', seek, true)
    const hidden = () => {
      if (document.hidden && follow.current) pause()
    }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      clearTimeout(timer)
      request.current++
      parent.removeEventListener('seeking', seek, true)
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

  return <div className="cal-audio" ref={dock} data-expanded={expanded} data-status={status} hidden={silent}
    role="group" aria-label="Chapter narration">
    <audio ref={sound} preload="none"
      onDurationChange={e => {
        const a = e.currentTarget
        if (a.dataset.chapter === slug && Number.isFinite(a.duration)) setDuration(a.duration)
      }}
      onPlaying={e => {
        const a = e.currentTarget
        if (a.dataset.chapter === slug && Number.isFinite(a.duration)) setDuration(a.duration)
      }}
      onTimeUpdate={e => {
        const a = e.currentTarget
        if (a.dataset.chapter !== slug) return
        setTime(a.currentTime)
        // Narration is the master clock. If decoding falls behind on a slow
        // device, recover the picture without interrupting the voice.
        const video = screen()
        if (!a.paused && video && !video.paused && !video.seeking && video.readyState >= 2 &&
            a.currentTime < video.duration && Math.abs(video.currentTime - a.currentTime) > 0.45) {
          video.currentTime = a.currentTime
        }
      }}
      onEnded={e => { if (e.currentTarget.dataset.chapter === slug) setStatus('ended') }}
      onError={e => { if (e.currentTarget.dataset.chapter === slug) setStatus('retry') }}
    />
    <button type="button" className="cal-listen" aria-label={label} title={label}
      onClick={() => playing ? pause() : play(replay)}>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
        {playing ? <path d="M4 3h4v14H4zm8 0h4v14h-4z"/> :
          <path d="M5 2.8v14.4L17 10z"/>}
      </svg>
      {status === 'off' || status === 'retry' || status === 'ended' ?
        <span>{status === 'off' ? 'Listen' : status === 'retry' ? 'Retry' : 'Replay'}</span> :
        <span className="cal-wave" aria-hidden>{bars.map((v, i) => <i key={i}
          style={{height: 3 + v * 17, color: duration && i / bars.length < time / duration ? 'var(--accent)' : undefined}} />)}</span>}
    </button>
    <button ref={options} type="button" className="cal-options" aria-label="Narration controls and transcript"
      aria-expanded={open} aria-controls="cal-audio-info" onClick={() => setOpen(!open)}>
      <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden fill="currentColor">
        <circle cx="3" cy="9" r="1.45"/><circle cx="9" cy="9" r="1.45"/><circle cx="15" cy="9" r="1.45"/>
      </svg>
    </button>
    <div id="cal-audio-info" hidden={!open}>
      <div className="cal-kicker">Narration</div>
      <p>{scripts[key]}</p>
      {status === 'retry' && <p role="status">Audio unavailable. Tap Retry to play again.</p>}
      {duration > 0 && <label>
        <span>{clock(time)}</span>
        <input aria-label="Narration position" type="range" min="0" max={duration} step="0.05"
          value={Math.min(time, duration)} onChange={e => {
            const seconds = e.target.valueAsNumber
            const video = screen()
            sound.current!.currentTime = seconds
            if (video && video.readyState) {
              const ended = video.ended
              video.currentTime = Math.min(seconds, video.duration)
              if (ended && playing && seconds < video.duration) void video.play().catch(() => {})
            }
            setTime(seconds)
            if (status === 'ended') setStatus('paused')
          }}/>
        <span>{clock(duration)}</span>
      </label>}
      <div className="cal-audio-keys">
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
