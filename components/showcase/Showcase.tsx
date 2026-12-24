'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { allChapters, getActs, pad, screenPath, type Act } from './catalog'
import { buildTimeline, lensAt, locate, railAt, settle, span, type Timeline } from './timeline'
import { Phone } from './Phone'
import { Rail } from './Rail'
import { IndexSheet } from './IndexSheet'
import { drawLens, lens } from './lens/store'
import './playback.css'

const LensCanvas = dynamic(() => import('./lens/LensCanvas'), { ssr: false })

type Clips = Record<string, string>
export type ShowcaseProps = { clips?: Clips; walkthrough?: string; poster?: string; only?: 'all' | 'final' }

function Arrow() {
  return <svg aria-hidden="true" className="pb-arrow" width="16" height="16" viewBox="0 0 20 20" fill="none">
    <path d="M5 15 15 5M7 5h8v8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function Lines({ text }: { text: string }) {
  return <>{text.split('\n').map((line, i) =>
    <span className="pb-line" key={i} style={{ '--i': i } as React.CSSProperties}><span>{line}</span></span>)}</>
}

function canDraw() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Rendered stills of the lens, one per stage of assembly: `still-0` lies fully
 * apart, `still-5` has every act's parts home. They cover the moment before the
 * 3D chunk has drawn, and stand in for it under reduced motion or without WebGL.
 */
const STILLS = 5

/** The narrow layout: phones, and tablets held upright. The stylesheet uses the same query. */
const NARROW = '(max-width: 699px), (max-width: 1023px) and (orientation: portrait)'

/** Seconds each stop is held when the tour is left to play. */
const DWELL = 4.6

export default function Showcase({ clips = {}, walkthrough, poster, only = 'all' }: ShowcaseProps) {
  const acts = useMemo(() => getActs(only), [only])
  const chapters = useMemo(() => allChapters(acts), [acts])
  const timeline = useMemo(() => buildTimeline(acts), [acts])
  const { stops } = timeline
  const end = stops.length - 1

  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  /** `reading` is the stop whose copy is up (-1 between), `passed` the last stop scrolled by. */
  const [where, setWhere] = useState({ reading: 0, passed: 0 })
  const [playing, setPlaying] = useState(false)
  /** 'static' until the browser is known to want motion: the server render is the reduced-motion page. */
  const [mode, setMode] = useState<'static' | 'motion'>('static')
  const [ready, setReady] = useState(false)
  /** False for the first frames in motion mode, so copy already painted by the server does not replay its entrance. */
  const [settled, setSettled] = useState(false)
  const [lensMode, setLensMode] = useState<'poster' | 'live' | 'drawn'>('poster')
  const [index, setIndex] = useState(false)
  const go = useRef<(stop: number, instant?: boolean) => void>(() => {})
  const scrub = useRef<(at: number, done: boolean) => void>(() => {})
  /** The stop a jump is on its way to, so a second key press continues from there. -1 when at rest. */
  const heading = useRef(-1)
  const labels = useRef<Record<number, HTMLElement | null>>({})
  const axis = useRef<HTMLElement>(null)

  const stop = stops[active]
  const chapter = stop.kind === 'chapter' ? chapters[stop.chapter]
    : stop.kind === 'act' ? acts[stop.act].chapters[0]
    : stop.kind === 'close' ? chapters[chapters.length - 1] : chapters[0]
  const upcoming = stops.slice(active + 1).find(s => s.kind === 'chapter')
  // The page opens and closes on the whole camera; in between, on the camera as built so far.
  const frame = stop.kind === 'hero' || stop.kind === 'close' ? 'whole' : String(Math.max(1, Math.round(((stop.act + 1) * STILLS) / timeline.acts)))

  useLayoutEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMode(still.matches ? 'static' : 'motion')
    sync()
    setReady(true)
    still.addEventListener('change', sync)
    return () => still.removeEventListener('change', sync)
  }, [])

  // The 3D chunk is fetched once the page is idle, and only where it can run.
  useEffect(() => {
    if (mode !== 'motion' || lensMode !== 'poster' || !canDraw()) return
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const id = idle(() => setLensMode('live'))
    return () => cancel(id as number)
  }, [mode, lensMode])

  // Reduced motion: the page is a plain document. Track what is being read.
  useEffect(() => {
    if (mode !== 'static') return
    const host = root.current!
    const items = Array.from(host.querySelectorAll<HTMLElement>('[data-stop]'))
    const read = () => {
      let at = 0
      items.forEach((item, i) => { if (item.getBoundingClientRect().top < innerHeight * 0.55) at = i })
      setActive(at)
      setWhere({ reading: at, passed: at })
    }
    read()
    addEventListener('scroll', read, { passive: true })
    addEventListener('resize', read)
    go.current = stopIndex => items[Math.max(0, Math.min(end, stopIndex))]?.scrollIntoView()
    return () => {
      removeEventListener('scroll', read)
      removeEventListener('resize', read)
    }
  }, [mode, end])

  useLayoutEffect(() => {
    if (mode !== 'motion') return
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
    const host = root.current!
    const track = host.querySelector<HTMLElement>('[data-track]')!
    const stage = host.querySelector<HTMLElement>('[data-stage]')!
    const phone = stage.querySelector<HTMLElement>('[data-phone]')!
    let unit = stage.offsetHeight
    let last = -1
    let reading = -2
    let passed = -1
    let hash = 0
    let at = 0

    const measure = () => {
      unit = stage.offsetHeight
      // Layout position, not the painted one: on a narrow stage the phone is lifted by a transform as the tour begins.
      const box = { left: phone.offsetLeft, top: phone.offsetTop, width: phone.offsetWidth, height: phone.offsetHeight }
      lens.phone = { x: box.left, y: box.top, width: box.width, height: box.height }
      lens.rise = parseFloat(getComputedStyle(host).getPropertyValue('--lift')) / 100 * unit || 0
      lens.narrow = matchMedia(NARROW).matches
      lens.acts = timeline.acts
      const column = stage.querySelector<HTMLElement>('.pb-chapter .pb-copy')?.getBoundingClientRect()
      lens.clear = column ? box.left + box.width / 2 - (column.right - stage.getBoundingClientRect().left) - 20 : 0
    }

    // Studio: `/?lens-still=<0..n|whole>` holds the lens in one stage of assembly
    // with the rest of the page hidden, for `scripts/showcase/capture.mjs`.
    const studio = new URLSearchParams(location.search).get('lens-still')

    const draw = (offset: number) => {
      if (studio !== null) return
      at = offset
      const position = locate(timeline, offset)
      const state = lensAt(timeline, position)
      const css = stage.style
      css.setProperty('--head', railAt(timeline, offset).toFixed(5))
      // How far through the current stop the scroll is, hold and transit together:
      // the copy drifts and its rule fills by it, so the page answers every pixel.
      const here = stops[position.index], next = stops[Math.min(end, position.index + 1)]
      css.setProperty('--local', next === here ? '0' : ((offset - here.from) / (next.from - here.from)).toFixed(4))
      css.setProperty('--dock', state.dock.toFixed(4))
      css.setProperty('--whole', state.whole.toFixed(4))
      // The filter carrier slides across the screen as the lens comes onto the phone's axis.
      css.setProperty('--wipe', position.index === 0 ? span(position.t, 0.52, 0.8).toFixed(4) : '1')
      lens.lift = lens.rise * state.dock
      drawLens(state)
      if (position.reading !== reading || position.index !== passed) {
        reading = position.reading
        passed = position.index
        setWhere({ reading, passed })
      }
      if (position.active !== last) {
        last = position.active
        if (last === heading.current) heading.current = -1
        setActive(last)
        // Keep the address in step with what is being read, without adding history entries.
        clearTimeout(hash)
        hash = window.setTimeout(() => history.replaceState(null, '', last ? '#' + stops[last].id : location.pathname + location.search), 400)
      }
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => draw((self.scroll() - self.start) / unit),
      onRefresh: self => {
        const before = unit
        measure()
        // A resize changes how many pixels a stop is long. Stay on the stop, not on the pixel.
        if (before && Math.abs(unit - before) > 1 && at > 0) window.scrollTo(0, self.start + at * unit)
        draw((self.scroll() - self.start) / unit)
      },
    })
    measure()
    draw((trigger.scroll() - trigger.start) / unit)
    ;(window as Window & { __lensInfo?: () => unknown }).__lensInfo = () => lens.info()

    if (studio !== null) {
      host.dataset.studio = ''
      const whole = studio === 'whole'
      lens.intro = 1
      // Stage n of the stills is the camera as it stands at the end of that share of the tour.
      const share = whole ? 1 : Number(studio) / STILLS
      const reached = whole ? stops[end] : [...stops].reverse().find(s => s.kind !== 'close' && s.kind !== 'hero' && s.to <= timeline.tour[0] + (timeline.tour[1] - timeline.tour[0]) * share + 1e-6) ?? stops[0]
      const state = lensAt(timeline, locate(timeline, reached.from))
      // Stage 0 is the camera laid apart as on the landing; the later stages are the tour's own view.
      drawLens(studio === '0' ? lensAt(timeline, locate(timeline, 0)) : { ...state, dial: 0 })
    }

    const top = (offset: number) => trigger.start + offset * unit
    // The server render is the in-flow page; a deep link has to be re-seated on the stage.
    const linked = stops.findIndex(s => s.id === location.hash.slice(1) || (location.hash === '#features' && s === stops[1]))
    if (linked > 0) {
      window.scrollTo(0, top(stops[linked].from + 0.02))
      ScrollTrigger.update()
    }
    go.current = (stopIndex, instant) => {
      heading.current = Math.max(0, Math.min(end, stopIndex))
      const target = stops[heading.current]
      const y = top(target.from + Math.min(0.04, (target.to - target.from) / 3))
      const far = Math.abs(stopIndex - last) > 2
      gsap.killTweensOf(window)
      if (instant) return window.scrollTo(0, y)
      if (!far) return void gsap.to(window, { scrollTo: { y, autoKill: false }, duration: 0.75, ease: 'power2.inOut' })
      // A long jump would flash every chapter in between. Dip the stage instead.
      gsap.timeline()
        .to(stage, { '--jump': 1, duration: 0.16, ease: 'power1.in' })
        .add(() => window.scrollTo(0, y))
        .to(stage, { '--jump': 0, duration: 0.3, ease: 'power1.out' }, '+=0.05')
    }
    scrub.current = (at, done) => {
      const [from, to] = timeline.tour
      const offset = from + (to - from) * at
      gsap.killTweensOf(window)
      window.scrollTo(0, top(done ? settle(timeline, offset) : offset))
    }

    // A fine pointer tilts the lens a degree or two. Touch screens are left alone.
    const tilt = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      lens.pointer.x = (event.clientX / innerWidth) * 2 - 1
      lens.pointer.y = (event.clientY / innerHeight) * 2 - 1
      lens.invalidate()
    }
    addEventListener('pointermove', tilt, { passive: true })

    const calm = requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true)))
    const fonts = document.fonts?.ready.then(() => ScrollTrigger.refresh())
    void fonts
    return () => {
      clearTimeout(hash)
      removeEventListener('pointermove', tilt)
      cancelAnimationFrame(calm)
      trigger.kill()
      gsap.killTweensOf(window)
      go.current = () => {}
      scrub.current = () => {}
    }
  }, [mode, timeline, stops, end])

  // Play: hold each stop for a few seconds, then move on. Any scroll input from the visitor takes over.
  useEffect(() => {
    if (!playing) return
    if (active >= end) return setPlaying(false)
    const timer = window.setTimeout(() => go.current(active + 1), DWELL * 1000)
    const stop = () => setPlaying(false)
    const inputs = ['wheel', 'touchstart', 'keydown'] as const
    inputs.forEach(name => addEventListener(name, stop, { passive: true }))
    return () => {
      clearTimeout(timer)
      inputs.forEach(name => removeEventListener(name, stop))
    }
  }, [playing, active, end])

  // Left and right step through the recording from anywhere on the page.
  useEffect(() => {
    const step = (event: KeyboardEvent) => {
      if (event.defaultPrevented || index || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [role=slider]')) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      go.current((heading.current < 0 ? active : heading.current) + (event.key === 'ArrowLeft' ? -1 : 1))
    }
    addEventListener('keydown', step)
    return () => removeEventListener('keydown', step)
  }, [active, index])

  const jump = useCallback((stopIndex: number) => (event: MouseEvent) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go.current(stopIndex)
  }, [])
  // The opening beat starts when the canvas has drawn: the camera is whole for a moment, then takes itself apart.
  const opening = useCallback(() => {
    setLensMode('drawn')
    if (lens.intro < 1) gsap.to(lens, { intro: 1, duration: 1.8, delay: 0.35, ease: 'power3.out', onUpdate: () => lens.invalidate() })
  }, [])
  const stopOf = (id: string) => stops.findIndex(s => s.id === id)
  const moving = mode === 'motion'
  const here = (i: number) => (moving
    ? { inert: where.reading !== i, 'data-state': where.reading === i ? 'on' : i <= where.passed ? 'past' : 'ahead' }
    : { id: stops[i].id })
  const reel = stop.kind === 'chapter' ? stop.chapter + 1 : stops.slice(0, active).filter(s => s.kind === 'chapter').length
  const onCallout = useCallback((name: number, x: number, y: number, show: number) => {
    const el = labels.current[name]
    if (!el) return
    // A marker whose parts lie behind the handset is drawn at its edge, on the axis, not under it.
    const edge = lens.phone.x - 22
    el.style.transform = `translate3d(${Math.min(edge, x).toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    el.style.opacity = show.toFixed(3)
    el.style.visibility = show > 0.02 ? 'visible' : 'hidden'
  }, [])
  /** The optical axis as a drawn centreline, from the far end of the stack to the phone. */
  const onAxis = useCallback((x1: number, y1: number, x2: number, y2: number, show: number) => {
    const el = axis.current
    if (!el) return
    el.style.width = Math.hypot(x2 - x1, y2 - y1).toFixed(1) + 'px'
    el.style.transform = `translate3d(${x1.toFixed(1)}px, ${y1.toFixed(1)}px, 0) rotate(${Math.atan2(y2 - y1, x2 - x1).toFixed(4)}rad)`
    el.style.opacity = show.toFixed(3)
  }, [])

  let count = 0
  return <main ref={root} className="pb" data-mode={mode} data-ready={ready} data-kind={stop.kind}
    data-lens={lensMode} data-settled={settled} data-count={chapters.length}>
    <header className="pb-header">
      <a className="pb-logo" href="#start" onClick={jump(0)} aria-label="DVREN, back to the start">
        <img src="/showcase/icon.webp" width={40} height={40} alt="" />DVREN
      </a>
      <nav aria-label="Site">
        <button type="button" onClick={() => setIndex(true)} aria-haspopup="dialog">Index</button>
        <a href="/demo">Live demo</a>
        <a className="pb-key" data-hot="true" href="/beta">Join the beta</a>
      </nav>
    </header>

    <div className="pb-track" data-track="" style={{ '--length': timeline.length } as React.CSSProperties}>
      {moving && <div className="pb-markers" aria-hidden="true">
        {stops.map(s => <div key={s.id} id={s.id} style={{ top: `calc(${s.from} * var(--view))` }}>
          {s === stops[1] && <span id="features" />}
        </div>)}
      </div>}

      <div className="pb-stage" data-stage="">
        <div className="pb-lens" aria-hidden="true">
          {/* Only the still for the current stage is requested, and none once the canvas has drawn. */}
          {lensMode !== 'drawn' && <picture key={frame}>
            {/* A narrow stage has its own still of the whole camera, framed for it. */}
            <source media={NARROW} srcSet="/showcase/lens/still-narrow.webp" width={780} height={1688} />
            <img className="pb-poster" data-on="true" src={`/showcase/lens/still-${frame}.webp`} alt="" width={1440} height={828} />
          </picture>}
          {!moving && <img className="pb-poster pb-poster-whole" src="/showcase/lens/still-whole.webp" alt="" width={1440} height={828} loading="lazy" />}
          {lensMode !== 'poster' && <LensCanvas onFirstFrame={opening} onLost={() => setLensMode('poster')} onCallout={onCallout} onAxis={onAxis} />}
        </div>

        <section className="pb-item pb-hero" data-stop="" {...here(0)} aria-labelledby="pb-title">
          <div className="pb-copy">
            <p className="pb-kicker">DVR Extraction Notes <span>/</span> iOS<u><span>/</span> {pad(timeline.acts)} acts, {pad(chapters.length)} chapters</u></p>
            <h1 id="pb-title"><small>DVR extractions</small><Lines text={'From request\nto report.'} /></h1>
            <div className="pb-intro">
              <p className="pb-lede">Document each camera, check the DVR clock and build your report on site.</p>
              <div className="pb-actions">
                <a className="pb-key" data-hot="true" href="/demo">Try the demo <Arrow /></a>
                <a className="pb-key" href="/beta">Join the beta</a>
              </div>
            </div>
          </div>
        </section>

        {moving && <div className="pb-axis-layer">
          <i className="pb-axis" ref={axis} aria-hidden="true" />
          <ol className="pb-callouts" aria-label="The camera, part by part, is the tour, act by act">
            {acts.map((act, a) => <li key={act.slug} ref={el => { labels.current[a] = el }}>
              <a href={'#' + act.slug} onClick={jump(stopOf(act.slug))} tabIndex={where.reading === 0 ? 0 : -1}>
                <i>{pad(a + 1)}</i><span>{act.word}</span>
              </a>
            </li>)}
          </ol>
        </div>}

        {acts.map((act: Act, a) => {
          const opener = stopOf(act.slug)
          return <div className="pb-act-group" key={act.slug}>
            <section className="pb-item pb-act" data-stop="" {...here(opener)} aria-labelledby={'title-' + act.slug}>
              {!moving && a === 0 && <span id="features" />}
              <div className="pb-copy">
                <p className="pb-kicker">Act {pad(a + 1)} <span>/</span> {pad(timeline.acts)}</p>
                <h2 id={'title-' + act.slug}><Lines text={act.word} /></h2>
                <p className="pb-lede">{act.summary}</p>
                <p className="pb-tally">{pad(act.chapters.length)} chapters <span>/</span> {a + 1}.1 to {a + 1}.{act.chapters.length}</p>
                <ol className="pb-contents">
                  {act.chapters.map((item, c) => <li key={item.slug} style={{ '--i': c } as React.CSSProperties}>
                    <a href={'#' + item.slug} onClick={jump(stopOf(item.slug))}><i>{a + 1}.{c + 1}</i>{item.label}</a>
                  </li>)}
                </ol>
              </div>
            </section>
            {act.chapters.map(item => {
              const n = ++count
              const at = stopOf(item.slug)
              return <article className="pb-item pb-chapter" data-stop="" key={item.slug} {...here(at)}
                data-first={item === act.chapters[0] ? '' : undefined} aria-labelledby={'title-' + item.slug}>
                <div className="pb-copy">
                  <p className="pb-kicker">
                    <b>{pad(n)}</b>{act.label} <span>/</span> {item.label}
                  </p>
                  <h2 id={'title-' + item.slug}><Lines text={item.title} /></h2>
                  <i className="pb-rule" aria-hidden="true" />
                  <p className="pb-body"><span>{item.copy}</span><span>{item.short}</span></p>
                  {!moving && item.captured && <img className="pb-still" src={screenPath(item)} alt={item.alt} width={804} height={1748} loading="lazy" />}
                </div>
              </article>
            })}
          </div>
        })}

        <section className="pb-item pb-close" data-stop="" {...here(end)} aria-labelledby="pb-close-title">
          <div className="pb-copy">
            <p className="pb-kicker">Assembled <span>/</span> {pad(chapters.length)} of {pad(chapters.length)}</p>
            <h2 id="pb-close-title"><Lines text={'Your next\nextraction.'} /></h2>
            <p className="pb-lede">Try a case in the live demo or join the beta to use DVREN on your iPhone.</p>
            <div className="pb-actions">
              <a className="pb-key" data-hot="true" href="/beta">Join the beta</a>
              <a className="pb-key" href="/demo">Try the demo <Arrow /></a>
            </div>
          </div>
        </section>

        {moving && <div className="pb-counter" aria-hidden="true"
          style={{ '--ones': reel, '--tens': Math.floor(reel / 10) } as React.CSSProperties}>
          <span className="pb-reel pb-tens"><span>{Array.from({ length: 10 }, (_, d) => <i key={d}>{d}</i>)}</span></span>
          <span className="pb-reel pb-ones"><span>{Array.from({ length: chapters.length + 2 }, (_, d) => <i key={d}>{d % 10}</i>)}</span></span>
        </div>}

        <Phone chapter={chapter} walking={stop.kind === 'hero'} upcoming={upcoming && chapters[upcoming.chapter]} clips={clips}
          walkthrough={walkthrough} poster={poster} playing={moving} />

        {moving && <Rail acts={acts} chapters={chapters} timeline={timeline} active={active}
          hidden={stop.kind === 'close'} playing={playing} dwell={DWELL}
          onPlay={() => setPlaying(value => !value)}
          onGo={stopIndex => go.current(stopIndex)} onScrub={(at, done) => scrub.current(at, done)}
          onIndex={() => setIndex(true)} />}
      </div>
    </div>

    <footer className="pb-footer">
      <div className="pb-footer-row">
        <p>FVA Development</p>
        <nav aria-label="Footer">
          <a href="/features">Features</a><a href="/roadmap">Roadmap</a><a href="/privacy">Privacy</a>
          <a href="/demo">Live demo</a><a href="/beta">Join the beta</a>
          <a href="#start" onClick={jump(0)}>Back to top</a>
        </nav>
      </div>
      <p className="pb-wordmark" aria-hidden="true">DVREN</p>
    </footer>

    <IndexSheet acts={acts} timeline={timeline as Timeline} active={active} open={index}
      onClose={() => setIndex(false)} onGo={stopIndex => go.current(stopIndex, mode === 'static')} />
  </main>
}
