'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Asterisk, Arrow, Atlas, Insert, Route } from './Atlas'
import { FeatureRecording } from './FeatureRecording'
import { chapters, mapIndex, number, screenPath, stop } from './guide'
import './field-guide.css'

type Mode = 'index' | 'zoom' | null
const end = chapters.length
const clamp = (n: number) => Math.min(1, Math.max(0, n))

function Phone({ index, play, enlarge }: { index: number; play: boolean; enlarge: () => void }) {
  const chapter = chapters[index]
  return (
    <button type="button" className="fg-phone" onClick={enlarge} aria-label={`Enlarge ${chapter.label} screen`}>
      <span className="fg-hardware" style={{'--tilt': `${chapter.tilt}deg`} as CSSProperties}>
        <span className="fg-rim" />
        <span className="fg-button fg-power" />
        <span className="fg-button fg-volume" />
        <span className="fg-glass">
          <span className="fg-display">
            {chapters.map(({slug}, i) => (
              <img key={slug} className={i === index ? 'fg-visible' : ''} src={screenPath(slug)}
                fetchPriority={i === mapIndex || i === 0 ? 'auto' : 'low'}
                alt="" width="603" height="1311" />
            ))}
            {play && <FeatureRecording slug={chapter.slug} />}
          </span>
        </span>
      </span>
      <span className="fg-tap"><span>Tap to enlarge</span><Arrow way="out" /></span>
    </button>
  )
}

function Step({index, backwards, go}: {index: number; backwards?: boolean; go: (i: number) => void}) {
  const chapter = stop(index)
  return (
    <a href={`#${chapter.slug}`} onClick={e => follow(e, index, go)}>
      {backwards && <Arrow way="prev" />} {chapter.label} {!backwards && <Arrow />}
    </a>
  )
}

function follow(event: MouseEvent<HTMLAnchorElement>, i: number, go: (i: number) => void) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  go(i)
}

export default function Showcase() {
  const root = useRef<HTMLDivElement>(null)
  const dialogue = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<Mode>(null)
  const [active, setActive] = useState(-1)
  const [linked, setLinked] = useState(false)
  const [bridge, setBridge] = useState(false)
  const [magnified, setMagnified] = useState(false)
  const inGuide = active >= 0 && active < end
  const index = Math.max(0, Math.min(end - 1, active))
  const current = chapters[index]
  const open = (next: Mode) => {
    setMode(next)
    setMagnified(false)
    dialogue.current?.showModal()
  }

  const go = (i: number) => {
    if (i < -1 || i > end) return
    dialogue.current?.close()
    const hash = '#' + stop(i).slug
    const section = document.getElementById(stop(i).slug)
    if (!section) return
    if (location.hash !== hash) history.pushState(history.state, '', hash)
    const skip = matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(i - active) > 2
    section.scrollIntoView({ block: 'start', behavior: skip ? 'instant' : 'smooth' })
    section.focus({ preventScroll: true })
  }

  useEffect(() => {
    const host = root.current!
    const spreads = Array.from(host.querySelectorAll<HTMLElement>('[data-spread]'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let offsets: number[] = []
    let stageHeight = 0
    let frame = 0, settled = 0, ready = false
    let previous = -2, showingMap = false
    function draw() {
      frame = 0
      const y = -host.getBoundingClientRect().top
      const first = Math.max(1, offsets[1])
      const p = clamp(y / first)
      let page = 0
      while (page < offsets.length - 1 && y > (offsets[page] + offsets[page+1]) / 2) page++
      const chapter = page - 1
      const approach = reduced.matches ? Number(page > 0) : clamp((p - .06) / .43)
      const remaining = clamp((offsets[end + 1] - y) / first)
      const opacity = reduced.matches ? Number(chapter >= 0 && chapter < end) : Math.min(1, approach * 2.5, remaining * 1.8)
      const delta = reduced.matches ? 0 : (y - offsets[page]) / first
      // Counter the native scroll only for the current spread. Taller sections
      // (for example, large-type accessibility settings) retain normal flow.
      const travel = y - offsets[page]
      const overflow = Math.max(0, (offsets[page + 1] ?? offsets[page] + stageHeight) - offsets[page] - stageHeight - 1)
      const lift = travel - Math.min(overflow, Math.max(0, travel))
      host.style.setProperty('--lift', lift.toFixed(2) + 'px')
      host.style.setProperty('--unfold', approach.toFixed(4))
      host.style.setProperty('--trace', (reduced.matches ? 1 : clamp((p - .35) / .4)).toFixed(4))
      host.style.setProperty('--visible', opacity.toFixed(4))
      host.style.setProperty('--shift', delta.toFixed(4))
      if (y > 4 && !ready) {
        host.classList.add('fg-past')
        ready = true
      }
      if (chapter !== previous) {
        spreads[previous + 1]?.removeAttribute('data-current')
        spreads[page].setAttribute('data-current', '')
        previous = chapter
        setActive(chapter)
      }
      // The last printed stop lands on the phone's map pin before chapter 01.
      const map = !reduced.matches && p > 0.01 && p <= .5
      if (map !== showingMap) {
        showingMap = map
        setBridge(map)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
      clearTimeout(settled)
      settled = window.setTimeout(() => {
        if (previous === -2 || (previous === -1 && !location.hash)) return
        if (previous === 0 && location.hash === '#features') return
        const hash = '#' + stop(previous).slug
        if (location.hash !== hash) history.replaceState(history.state, '', hash)
      }, 220)
    }
    const measure = () => {
      stageHeight = host.querySelector<HTMLElement>('.fg-stage')!.offsetHeight
      offsets = spreads.map(s => s.offsetTop)
      draw()
    }
    host.classList.add('fg-linked')
    setLinked(true)
    const resize = new ResizeObserver(measure)
    resize.observe(host)
    measure()
    const target = location.hash === '#features' ? spreads[1] : spreads.find(s => '#' + s.id === location.hash)
    if (target) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
      draw()
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', draw)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settled)
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      reduced.removeEventListener('change', draw)
    }
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || mode) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        go(active + (event.key === 'ArrowRight' ? 1 : -1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="fg" ref={root} data-slug={current.slug} data-tour={inGuide}>
      <header className="fg-header">
        <a className="fg-brand" href="#cover" onClick={e => follow(e, -1, go)} aria-label="DVREN cover">
          <Asterisk /> DVREN
        </a>
        <noscript><a href="#features">Features <Arrow way="down" /></a></noscript>
        <button type="button" aria-haspopup="dialog" aria-expanded={mode === 'index'} onClick={() => open('index')}>Index <span>＋</span></button>
        <a className="fg-live" href="/demo">Live demo <Arrow way="out" /></a>
        <a className="fg-beta" href="/beta">Join the beta <Arrow way="out" /></a>
      </header>

      <div className="fg-stage">
        <Atlas />
        <div className="fg-paper" />
        <div className="fg-plates">
          <Insert key={current.slug} slug={current.slug} />
          <Route />
        </div>
        <div className="fg-stops" inert={!inGuide}>
          {[-1, 0, 1].map(step => {
            const i = index + step
            const target = stop(i)
            return (
              <a key={step} className={`fg-stop fg-stop-${step+1}`} href={'#' + target.slug}
                 onClick={e => {
                   if (!step) { e.preventDefault(); open('index') }
                   else follow(e, i, go)
                 }} aria-label={step ? target.label : 'Open chapter index'} aria-current={step === 0 ? 'step' : undefined}>
                <span>{step ? target.label : 'Chapter index'}</span>
              </a>
            )
          })}
        </div>
        <div className="fg-hand" inert={!inGuide}>
          <Phone index={bridge ? mapIndex : index} play={inGuide && !mode} enlarge={() => open('zoom')} />
        </div>
        <div aria-hidden="true" className="fg-pin" />
        <nav className="fg-steps" aria-label="Page through the guide" inert={!inGuide}>
          <Step index={index - 1} go={go} backwards />
          <Step index={index + 1} go={go} />
        </nav>
      </div>

      <main>
      <section data-spread tabIndex={-1} id="cover" className="fg-cover">
        <div className="fg-intro" inert={linked && active !== -1}>
          <div className="fg-kicker">A field guide to CCTV recovery</div>
          <h1>DVR<br />Extraction<br /><em>Notes</em></h1>
          <p>One case can take you to a dozen doors. Keep each address, camera and report together on your phone.</p>
          <a className="fg-cta" href="#cases-locations" onClick={e => follow(e, 0, go)}>Open the guide <Arrow way="down" /></a>
        </div>
      </section>

      {chapters.map(({slug, lines, label, deck}, i) => (
        <section key={slug} className="fg-spread" data-spread tabIndex={-1} id={slug} aria-labelledby={slug + '-title'}>
          {i === 0 && <span className="fg-anchor" id="features" aria-hidden="true" />}
          <div className="fg-sheet">
            <div className="fg-kicker"><span>{number(i+1)} <span className="fg-total"> &nbsp;/&nbsp; {end}</span></span><span>{label}</span></div>
            <h2 id={slug + '-title'}>{lines[0]}<em>{lines[1]}</em></h2>
            <p>{deck}</p>
          </div>
          <noscript><img alt={label} width="603" height="1311" src={screenPath(slug)} /></noscript>
        </section>
      ))}

      <section className="fg-finish" data-spread tabIndex={-1} id="beta">
        <div className="fg-intro" inert={linked && active !== end}>
          <div className="fg-kicker">DVR Extraction Notes &nbsp; / &nbsp; iOS</div>
          <h2>Take it<br /><em>on site.</em></h2>
          <p>Built by a video analyst with 15 years in the field and over 1,500 extractions. Try a case in your browser or join the iOS beta.</p>
          <div className="fg-actions">
            <a href="/beta" className="fg-cta">Join the beta <Arrow way="out" /></a>
            <a href="/demo">Live demo <Arrow way="out" /></a>
          </div>
        </div>
        <footer inert={linked && active !== end}>
          <a href="#cover" onClick={e => follow(e, -1, go)}>Back to cover <Arrow way="up"/></a>
          <a href="/privacy">Privacy</a><a href="/roadmap">Roadmap</a>
          <span>FVA Development</span>
        </footer>
      </section>

      </main>
      <dialog ref={dialogue} className={`fg-dialog fg-${mode}`} aria-labelledby="fg-dialog-title"
        onClose={() => setMode(null)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="fg-panel">
          <header>
            <h2 id="fg-dialog-title">{mode === 'index' ? 'Field guide' : current.label}</h2>
            <button type="button" aria-label="Close" onClick={() => dialogue.current?.close()}>×</button>
          </header>
          {mode === 'index' ? <>
            <nav aria-label="Chapter index">
              {chapters.map(({slug, label}, i) => (
                <a key={slug} href={'#' + slug} onClick={e => follow(e, i, go)} aria-current={active === i ? 'step' : undefined}>
                  <small>{number(i + 1)}</small>{label}<Arrow />
                </a>
              ))}
            </nav>
            <div className="fg-actions">
              <a href="/demo">Live demo <Arrow way="out" /></a>
              <a href="/beta">Join the beta <Arrow way="out" /></a>
            </div>
          </> : mode === 'zoom' ? <>
            <div className="fg-inspect">
              <div className="fg-zoom-screen" data-large={magnified}>
                <button type="button" aria-label={magnified ? 'Zoom out' : 'Zoom in'} aria-pressed={magnified}
                  onClick={() => setMagnified(!magnified)}>
                  <img alt={current.label + ' in DVREN'} src={screenPath(current.slug)} width="603" height="1311" />
                </button>
                <FeatureRecording slug={current.slug} controls />
              </div>
            </div>
            <p>{current.detail} {current.slug === 'on-device' && <a href="/privacy">Privacy</a>}</p>
          </> : null}
        </div>
      </dialog>
    </div>
  )
}
