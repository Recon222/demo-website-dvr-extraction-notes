'use client'

import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { pad, screenPath, type Act, type Chapter } from './catalog'
import type { Timeline } from './timeline'

type RailProps = {
  acts: Act[]
  chapters: Chapter[]
  timeline: Timeline
  /** Index of the stop being read. */
  active: number
  hidden: boolean
  playing: boolean
  /** Seconds a stop is held while playing. */
  dwell: number
  onPlay: () => void
  onGo: (stop: number) => void
  /** Scrub to a point on the rail, 0 to 1. `done` is the release. */
  onScrub: (at: number, done: boolean) => void
  onIndex: () => void
}

/**
 * The playback rail: the tour drawn as a recording. One segment per act, one
 * tick per chapter, a playhead that follows the scroll and can be dragged. The
 * stage writes the playhead's place into `--head`; nothing here re-renders on
 * scroll.
 */
export function Rail({ acts, chapters, timeline, active, hidden, playing, dwell, onPlay, onGo, onScrub, onIndex }: RailProps) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const { stops, tour } = timeline
  const length = tour[1] - tour[0]
  const place = (offset: number) => ((offset - tour[0]) / length) * 100 + '%'
  const first = 1, last = stops.length - 2
  const stop = stops[Math.max(first, Math.min(last, active))]
  const act = acts[stop.act]
  const chapter = stop.kind === 'chapter' ? chapters[stop.chapter] : undefined

  const at = (event: PointerEvent) => {
    const box = track.current!.getBoundingClientRect()
    return Math.max(0, Math.min(1, (event.clientX - box.left) / box.width))
  }
  const keys = (event: KeyboardEvent) => {
    const actStops = stops.map((s, i) => (s.kind === 'act' ? i : -1)).filter(i => i > 0)
    const target = {
      ArrowRight: active + 1, ArrowUp: active + 1, ArrowLeft: active - 1, ArrowDown: active - 1,
      Home: first, End: last,
      PageUp: [...actStops].reverse().find(i => i < active) ?? first,
      PageDown: actStops.find(i => i > active) ?? last,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    event.stopPropagation()
    onGo(Math.max(first, Math.min(last, target)))
  }

  return <nav className="pb-rail" aria-label="Tour playback" inert={hidden} data-hidden={hidden}>
    <div className="pb-transport">
      <button type="button" className="pb-play" onClick={onPlay} aria-pressed={playing}
        aria-label={playing ? 'Pause the tour' : 'Play the tour'}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          {playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" /> : <path d="M3.5 1.8 12 7l-8.5 5.2z" />}
        </svg>
        {playing && <i key={active} style={{ animationDuration: dwell + 's' }} />}
      </button>
      <div className="pb-rocker" role="group" aria-label="Step through the tour">
        <button type="button" onClick={() => onGo(active - 1)} aria-label="Previous">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M9.5 2 4 7l5.5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" onClick={() => onGo(active + 1)} aria-label="Next">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M4.5 2 10 7l-5.5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <p className="pb-readout" aria-live="polite">
        <span>Act {pad(stop.act + 1)}</span>
        <b>{chapter ? pad(stop.chapter + 1) : '··'}</b>
        <span>/ {pad(chapters.length)}</span>
        <span className="pb-sr"> {chapter ? chapter.label : act.label}</span>
      </p>
    </div>

    <div className="pb-scrub" ref={track} role="slider" tabIndex={0} aria-label="Position in the tour"
      aria-valuemin={first} aria-valuemax={last} aria-valuenow={Math.max(first, Math.min(last, active))}
      aria-valuetext={chapter ? `Chapter ${stop.chapter + 1} of ${chapters.length}, ${chapter.label}` : `Act ${stop.act + 1}, ${act.label}`}
      onKeyDown={keys}
      onPointerDown={event => {
        if (event.button) return
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        onScrub(at(event), false)
      }}
      onPointerMove={event => { if (dragging.current) onScrub(at(event), false) }}
      onPointerUp={event => {
        if (!dragging.current) return
        dragging.current = false
        onScrub(at(event), true)
      }}
      onPointerCancel={() => { dragging.current = false }}>
      <div className="pb-ruler" aria-hidden="true" />
      {acts.map((item, a) => {
        const opener = stops.findIndex(s => s.kind === 'act' && s.act === a)
        const next = stops.findIndex(s => s.kind === 'act' && s.act === a + 1)
        const from = stops[opener].from
        const to = next < 0 ? tour[1] : stops[next].from
        return <div className="pb-segment" key={item.slug} data-current={stop.act === a} data-past={stop.act > a}
          style={{ left: place(from), width: ((to - from) / length) * 100 + '%' }}>
          <span className="pb-segment-name"><i>{pad(a + 1)}</i>{item.word}</span>
        </div>
      })}
      {stops.map((s, i) => s.kind === 'chapter' && <span className="pb-tick" key={s.id}
        data-current={i === active} data-past={i < active} style={{ left: place((s.from + s.to) / 2) }}>
        <span className="pb-tip">
          {chapters[s.chapter].captured && <img src={screenPath(chapters[s.chapter])} alt="" width={36} height={78} loading="lazy" />}
          <span><i>{pad(s.chapter + 1)}</i>{chapters[s.chapter].label}</span>
        </span>
      </span>)}
      <div className="pb-played" aria-hidden="true" />
      <div className="pb-head" aria-hidden="true"><i /></div>
    </div>

    <button type="button" className="pb-index-key" onClick={onIndex} aria-haspopup="dialog">
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M2 3.5h10M2 7h10M2 10.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      Index
    </button>
  </nav>
}
