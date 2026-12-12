'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Icon } from './Icons'
import { Voice } from './Voice'
import { FeatureRecording } from './FeatureRecording'
import { number, narration, screenshot, story } from './story'
import { Night, openingShot, sceneController } from './Night'
import './showcase.css'

type Panel = 'chapters' | 'transcript' | 'image'
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const textTitle = (title: string) => title.replace(/[*/]/g, '')

function Heading({ title }: {title: string}) {
  return <>{title.split('/').map((line, i) => <span key={line}>
    {i > 0 && <br/>}
    {line.split('*').map((s, k) => k % 2 ? <em key={s}>{s}</em> : s)}
  </span>)}</>
}

function Handset({index, enlarge, covered}: {index: number, enlarge: () => void, covered: boolean}) {
  const chapter = story[index || 1]
  return (
    <div className="ns-handset" aria-hidden={!index}>
      <button type="button" className="ns-inspect" onClick={enlarge} tabIndex={index ? 0 : -1} aria-label={'Enlarge ' + chapter.label + ' screen'}>
        <span className="ns-device">
          <span className="ns-edge" aria-hidden />
          <span className="ns-volume" aria-hidden />
          <span className="ns-power" aria-hidden />
          <span className="ns-rim">
            <span className="ns-bezel">
              <span className="ns-glass">
                {story.slice(1).map((s, i) => (
                  <img key={s.slug} src={screenshot(s.slug)} width={603} height={1311}
                    loading={i < 2 || s.slug === chapter.slug ? 'eager' : 'lazy'}
                    className={s.slug === chapter.slug ? 'ns-current' : undefined}
                    alt={s.slug === chapter.slug ? s.screen : ''}/>
                ))}
                <FeatureRecording slug={index && !covered ? chapter.slug : ''}/>
              </span>
            </span>
          </span>
        </span>
        <span className="ns-enlarge"><span>Tap to enlarge</span><Icon name="diagonal" size={14}/></span>
      </button>
    </div>
  )
}

export default function Showcase() {
  const stage = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [panel, setPanel] = useState<Panel>()
  const [zoom, setZoom] = useState(false)
  const [index, setIndex] = useState(0)
  const [still, setStill] = useState(false)
  const current = story[index]
  const next = story[index + 1]

  useEffect(() => openingShot(stage.current!), [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const view = stage.current!
    const page = root.current!
    const moveScene = sceneController(view)
    let frame = 0
    let timer = 0
    let last = -1
    let rendered = -1
    let previousTime = 0
    let progress = 0
    let requested = -1
    const place = (i: number, smooth: boolean) => {
      const start = page.getBoundingClientRect().top + window.scrollY
      window.scrollTo({top: start + i * view.offsetHeight, behavior: smooth && !still ? 'smooth' : 'instant'})
    }
    const draw = (now: number) => {
      frame = 0
      const pos = Math.min(story.length - 1, Math.max(0, -page.getBoundingClientRect().top / view.offsetHeight))
      last = Math.round(pos)
      // Keep the first camera move legible on a single mouse-wheel tick.
      // The picture always settles on one side of the cut. Scroll stays native.
      const goal = still ? Math.min(last, 1) : pos < .5 ? pos * .6 : Math.min(1, .64 + (pos - .5) * .72)
      const amount = Math.max(0, now - previousTime) / (progress > .29 && progress < .62 ? 930 : 510)
      previousTime = now
      if (still || rendered < 0 || pos > 1.05 || Math.abs(progress - goal) <= amount) {
        progress = goal
      } else {
        progress += Math.sign(goal - progress) * amount
        frame = requestAnimationFrame(draw)
      }
      const t = progress
      const active = t < .5 ? 0 : Math.max(1, last)
      if (active !== rendered) {
        rendered = active
        setIndex(active)
      }
      view.style.setProperty('--ns-intro', String(1 - clamp((t - .25) * 6.25)))
      view.style.setProperty('--ns-arrive', String(clamp((t - .4) * 8)))
      const tilt = still || pos < 1 ? 0 : Math.sin(2 * Math.PI * pos)
      view.style.setProperty('--ns-tilt', String(tilt))
      moveScene(t, still ? active : pos)
    }
    const navigate = (e: Event) => {
      const id = (e as CustomEvent<number>).detail
      requested = id
      requestAnimationFrame(() => place(id, true))
    }
    const jumpToHash = () => {
      const id = location.hash === '#features' ? 1 : story.findIndex(s => s.slug === window.location.hash.slice(1))
      if (id >= 0 || !location.hash) {
        rendered = -1
        place(Math.max(id, 0), false)
      }
    }
    const scroll = () => {
      if (!frame) {
        previousTime = performance.now() - 16
        frame = requestAnimationFrame(draw)
      }
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const hash = last > 0 || requested === 0 ? '#' + story[last].slug : ''
        if (location.hash !== hash) history.replaceState(history.state, '', hash || location.href.split('#')[0])
        requested = -1
      }, 200)
    }
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
          dialog.current?.open || (event.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')) return
      let to = requested < 0 ? last : requested
      switch (event.key) {
        case 'ArrowRight': case 'ArrowDown': case 'PageDown': to++; break
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp': to--; break
        case 'Home': to = 0; break
        case 'End': to = story.length - 1; break
        default: return
      }
      event.preventDefault()
      const target = Math.max(0, Math.min(story.length - 1, to))
      requested = target
      place(target, true)
    }
    if (location.hash) jumpToHash()
    draw(performance.now())
    page.addEventListener('chapter', navigate)
    window.addEventListener('hashchange', jumpToHash)
    window.addEventListener('scroll', scroll, {passive: true})
    window.addEventListener('resize', scroll)
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      page.removeEventListener('chapter', navigate)
      window.removeEventListener('hashchange', jumpToHash)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
      window.removeEventListener('keydown', key)
    }
  }, [still])

  useEffect(() => {
    if (!panel) return
    const modal = dialog.current!
    const old = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    modal.showModal()
    return () => {
      modal.close()
      document.documentElement.style.overflow = old
    }
  }, [panel])

  function close() {
    setZoom(false)
    setPanel(undefined)
  }

  function go(i: number, event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    close()
    const url = '#' + story[i].slug
    if (location.hash !== url) history.pushState(history.state, '', url)
    root.current?.dispatchEvent(new CustomEvent('chapter', {detail: i}))
  }

  return (
    <main ref={root} className="ns-story" style={{height: story.length * 100 + 'svh'}}>
      <div ref={stage} className="ns-stage" data-opening={index === 0} data-still={still}>
        <Night still={still}/>
        <header className="ns-header">
          <a href="#intro" className="ns-logo" aria-label="DVREN, start of story" onClick={e => go(0, e)}>DVREN</a>
          <button type="button" onClick={() => setPanel('chapters')} aria-haspopup="dialog">Chapters <Icon name="plus"/></button>
          <a className="ns-demo" href="/demo">Live demo <Icon name="diagonal"/></a>
          <a className="ns-beta" href="/beta">Join the beta</a>
        </header>
        <section className="ns-copy" aria-live="polite" aria-atomic="true">
          {index === 0 ? (
            <div className="ns-intro">
              <p className="ns-kicker">DVR Extraction Notes <span>/</span> A field story</p>
              <h1><Heading title={current.title}/></h1>
              <p className="ns-text">{current.copy}</p>
            </div>
          ) : (
            <div key={current.slug} className="ns-chapter">
              <p className="ns-kicker">{number(index)} <span>/</span> {current.label} <span className="ns-scene">{current.scene}</span></p>
              <h2><Heading title={current.title}/></h2>
              <p className="ns-text"><span>{current.copy}</span><span>{current.short}</span></p>
              {!next && <div className="ns-endlinks">
                <a className="ns-beta" href="/beta">Join the beta</a>
                <a href="/demo">Live demo <Icon name="diagonal"/></a>
              </div>}
            </div>
          )}
        </section>
        <Voice slug={current.slug} onRead={() => setPanel('transcript')}/>
        <Handset index={index} covered={!!panel} enlarge={() => setPanel('image')}/>
        <div className="ns-frame" aria-hidden><img src="/showcase/empty.webp" alt=""/><span>CAM 02　 02:15:00</span></div>
        <footer className="ns-foot">
          {index === 0 ? <>
            <a href="#cases-locations" onClick={e => go(1, e)}><Icon name="down" size={15}/> Scroll to follow the case</a>
            <div className="ns-stamp"><span>CAM 02</span><time>02:14:58</time></div>
          </> : <>
            <a href={next ? '#' + next.slug : '#intro'} onClick={e => go(next ? index + 1 : 0, e)}>
              {next ? <>Next <span>/</span> {next.label} <Icon name="down" size={15}/></> : <>Back to the start <Icon name="up" size={15}/></>}
            </a>
            <button type="button" onClick={() => setPanel('chapters')} aria-label={'Open chapters, ' + index + ' of 11'}>{number(index)} / 11</button>
          </>}
        </footer>
        <dialog ref={dialog} className="ns-dialog" data-panel={panel} onCancel={close} onClick={e => {if (e.currentTarget === e.target) close()}} aria-labelledby="ns-dialogtitle">
          {panel && <div className="ns-sheet">
            <header><h2 id="ns-dialogtitle">{panel === 'chapters' ? 'Chapters' : panel === 'transcript' ? 'Transcript' : current.label}</h2>
              <button type="button" aria-label="Close" onClick={close} autoFocus><Icon name="close" size={22}/></button>
            </header>
            {panel === 'chapters' && <>
              <nav aria-label="Story chapters">
                {story.map((s, i) => <a key={s.slug} href={'#' + s.slug} aria-current={index === i ? 'step' : undefined} onClick={e => go(i, e)}>
                  <span>{i === 0 ? '00' : number(i)}</span>{s.label}<Icon name="right"/>
                </a>)}
              </nav>
              <div className="ns-more">
                <a href="/demo">Live demo <Icon name="diagonal"/></a>
                <a href="/beta">Join the beta</a>
                <a href="/privacy">Privacy</a>
                <a href="/roadmap">Roadmap</a>
              </div>
            </>}
            {panel === 'transcript' && <article>
              <p className="ns-kicker">{number(index)} / {current.label}</p>
              <h3>{textTitle(current.title)}</h3>
              <p>{narration[current.slug]}</p>
            </article>}
            {panel === 'image' && <div className="ns-lightbox">
              <div className="ns-preview" data-zoom={zoom}>
                <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? 'Fit screen' : 'Zoom in'}>
                  <img src={screenshot(current.slug)} width={603} height={1311} alt={current.screen}/>
                </button>
                <FeatureRecording slug={current.slug} controls />
              </div>
            </div>}
          </div>}
        </dialog>
      </div>
    </main>
  )
}
