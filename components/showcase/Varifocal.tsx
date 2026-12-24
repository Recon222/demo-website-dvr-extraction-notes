'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { buildGroups, buildStops, focalLength, number, screenPath, type Feature, type Stop } from './catalog'
import { FocusScale } from './FocusScale'
import { Narration } from './Narration'
import { Phone, type Screen } from './Phone'
import { useTour } from './useTour'
import './varifocal.css'

const LensStage = dynamic(() => import('./LensStage'), { ssr: false })

type Clips = Readonly<Record<string, string>>
const Recordings = createContext<Clips>({})

/** Clips are resolved on the server, so a missing recording never costs a request. */
export function RecordingProvider({ clips, children }: { clips: Clips; children: ReactNode }) {
  return <Recordings.Provider value={clips}>{children}</Recordings.Provider>
}

export const WALKTHROUGH = 'walkthrough'

function Arrow({ direction = 'out' }: { direction?: 'down' | 'up' | 'out' | 'right' }) {
  return <svg aria-hidden="true" className={'vf-arrow vf-' + direction} width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function Actions({ beta = false }: { beta?: boolean }) {
  return <div className="vf-actions">
    <a className="vf-key" data-hot={!beta} href="/demo">Try the demo <Arrow /></a>
    <a className="vf-key" data-hot={beta} href="/beta">Join the beta</a>
  </div>
}

/** Two-line headlines resolve one line after the other. */
function Lines({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split('\n').map((line, i) =>
    <span className="vf-line" key={i} style={{ '--n': from + i } as React.CSSProperties}>{line}</span>)}</>
}

function webgl() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export default function Varifocal({ features }: { features?: number }) {
  const groups = useMemo(() => buildGroups(features), [features])
  const stops = useMemo(() => buildStops(groups), [groups])
  const { root, active, copy, motion, ready, go, frame, scheme } = useTour(stops)
  const clips = useContext(Recordings)
  const menu = useRef<HTMLDetailsElement>(null)
  const [lens, setLens] = useState<'poster' | 'loading' | 'live'>('poster')
  const [zoomed, setZoomed] = useState(false)
  const end = stops.length - 1
  const current = stops[active]
  const total = stops.filter(stop => stop.kind === 'feature').length

  // The 3D chunk is fetched once the page is idle, so the copy and the phone paint first.
  useEffect(() => {
    if (!motion) return setLens('poster')
    if (!webgl()) return
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const handle = idle(() => setLens(state => state === 'poster' ? 'loading' : state))
    return () => cancel(handle)
  }, [motion])
  const onReady = useCallback(() => setLens('live'), [])
  const onLost = useCallback(() => setLens('poster'), [])

  useEffect(() => {
    const dismiss = (event: Event) => {
      const details = menu.current
      if (details?.open && !details.contains(event.target as Node)) details.open = false
    }
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.target instanceof HTMLInputElement ||
          event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      const details = menu.current
      if (details?.open) {
        if (event.key === 'Escape') {
          details.open = false
          details.querySelector('summary')?.focus()
        }
        return
      }
      if (zoomed) {
        if (event.key === 'Escape') setZoomed(false)
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      go(active + (event.key === 'ArrowLeft' ? -1 : 1))
    }
    document.addEventListener('click', dismiss)
    document.addEventListener('focusin', dismiss)
    window.addEventListener('keydown', navigate)
    return () => {
      document.removeEventListener('click', dismiss)
      document.removeEventListener('focusin', dismiss)
      window.removeEventListener('keydown', navigate)
    }
  }, [active, go, zoomed])

  // Leaving the stop puts the phone back.
  useEffect(() => setZoomed(false), [active])

  const jump = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const details = menu.current
    if (details?.open) {
      details.open = false
      details.querySelector('summary')?.focus()
    }
    go(index)
  }

  const screen = useCallback((feature: Feature): Screen => ({
    key: feature.slug, poster: feature.poster && screenPath(feature.poster), clip: clips[feature.slug],
    alt: feature.poster ? feature.alt : feature.label + ': screen recording to come.',
    number: number((stops.find(stop => stop.id === feature.slug) as Extract<Stop, { kind: 'feature' }>).number),
    label: feature.label,
  }), [clips, stops])
  const walkthrough: Screen = useMemo(() => ({
    key: WALKTHROUGH, poster: screenPath(WALKTHROUGH), clip: clips[WALKTHROUGH],
    alt: 'A walkthrough of DVR Extraction Notes, from the case list to the finished report.',
  }), [clips])
  /** A group opener already shows the first clip of its group. */
  const on = useCallback((stop: Stop | undefined): Screen | undefined => {
    if (!stop) return undefined
    if (stop.kind === 'feature') return screen(stop.feature)
    // An opener shows its group's first clip that exists, so the handoff resolves onto a real picture.
    if (stop.kind === 'group') return screen(stop.features.find(feature => clips[feature.slug]) ?? stop.features[0])
    return walkthrough
  }, [screen, walkthrough, clips])
  const upcoming = on(stops.slice(active + 1).find(stop => on(stop)!.key !== on(current)!.key))

  // In the static layout every stop is its own anchor. In the moving one the
  // anchors are empty markers laid along the track.
  const anchor = (i: number) => motion ? {} : { id: stops[i].id, 'data-mark': '' }
  const shown = (i: number) => motion ? {
    inert: copy !== i,
    'data-state': copy === i ? 'on' : i < active || (i === active && i !== 1 && i !== end) ? 'after' : 'before',
  } : {}
  const tour = current.kind === 'feature' || current.kind === 'group'

  return <main ref={root} className="vf" data-motion={motion} data-ready={ready} data-kind={current.kind} data-lens={lens} data-zoomed={zoomed}>

    <div className="vf-track" data-track="" style={{ '--units': scheme.total } as React.CSSProperties}>
      <div className="vf-stage" data-stage="">
        <header className="vf-header">
          <a className="vf-logo" href="#start" onClick={jump(0)} aria-label="DVREN home">
            <img src="/showcase/icon.webp" width={40} height={40} alt="" />DVREN
          </a>
          <details className="vf-menu" ref={menu}>
            <summary>Features</summary>
            <nav className="vf-directory" aria-label="Jump to a feature">
              {groups.map((group, g) => <div key={group.id} className="vf-directory-group">
                <a className="vf-kicker" href={'#group-' + group.id} onClick={jump(stops.findIndex(stop => stop.id === 'group-' + group.id))}>
                  {number(g + 1)} <span>/</span> {group.label}
                </a>
                {group.features.map(feature => {
                  const i = stops.findIndex(stop => stop.id === feature.slug)
                  const stop = stops[i] as Extract<Stop, { kind: 'feature' }>
                  return <a key={feature.slug} href={'#' + feature.slug} onClick={jump(i)} aria-current={active === i ? 'step' : undefined}>
                    <span>{number(stop.number)}</span>{feature.label}<Arrow direction="right" />
                  </a>
                })}
              </div>)}
            </nav>
          </details>
          <a href="/demo">Live demo</a>
          <a href="/beta" className="vf-header-beta" aria-label="Join the beta"><span>Join<span> the beta</span></span><Arrow /></a>
          <Narration slug={current.kind === 'feature' ? current.feature.slug : current.id} />
        </header>

        <div className="vf-lens-slot" data-lens-slot="hero" aria-hidden="true">
          <img className="vf-lens-poster" src="/showcase/lens/poster-hero.webp" alt="" width={1200} height={1200} decoding="async" />
        </div>
        {motion && <div className="vf-lens-slot" data-lens-slot="ring" aria-hidden="true" />}
        {motion && <div className="vf-lens-slot" data-lens-slot="face" aria-hidden="true">
          <img className="vf-lens-poster" src="/showcase/lens/poster-face.webp" alt="" width={1200} height={1200} loading="lazy" decoding="async" />
        </div>}
        {motion && lens !== 'poster' && <LensStage frame={frame} stops={stops} onReady={onReady} onLost={onLost} />}

        <section className="vf-stop vf-hero" data-stop="" data-on="" {...anchor(0)} {...shown(0)} aria-labelledby="vf-title">
          <div className="vf-copy vf-cover">
            <p className="vf-kicker"><span className="vf-line" style={{ '--n': 0 } as React.CSSProperties}>DVR Extraction Notes <span>/</span> iOS</span></p>
            <h1 id="vf-title">
              <span className="vf-line vf-lead" style={{ '--n': 1 } as React.CSSProperties}>CCTV recovery,</span>
              <Lines text={'from request\nto report.'} from={2} />
            </h1>
            <i className="vf-rule" />
            <div className="vf-lede">
              <p className="vf-body"><span className="vf-line" style={{ '--n': 4 } as React.CSSProperties}>Document each camera, check the DVR clock and build your report on site.</span></p>
              <div className="vf-line" style={{ '--n': 5 } as React.CSSProperties}><Actions /></div>
            </div>
          </div>
          {!motion && <Phone current={walkthrough} />}
          <p className="vf-explore">
            <a href="#features" onClick={jump(1)}><Arrow direction="down" /> Scroll to go inside</a>
            <span>{total} features <span>/</span> {groups.length} parts</span>
          </p>
        </section>

        {stops.map((stop, i) => {
          if (stop.kind === 'group') {
            const mm = focalLength(stop.groupIndex, groups.length)
            return <section key={stop.id} className="vf-stop vf-group" data-stop="" data-lead="4" {...anchor(i)} {...shown(i)}
              aria-labelledby={'title-' + stop.id}>
              {!motion && i === 1 && <span id="features" className="vf-alias" />}
              <div className="vf-copy">
                <p className="vf-kicker"><span className="vf-line" style={{ '--n': 0 } as React.CSSProperties}>
                  Part {number(stop.groupIndex + 1)} <span>/</span> {number(groups.length)}{stop.continued && <em>Continued</em>}</span>
                  <span className="vf-line vf-aside" style={{ '--n': 0 } as React.CSSProperties}>
                    {stop.continued ? stop.features.length + ' more' : stop.group.features.length + ' features'} <span>/</span> Zoom <b>{mm}</b> mm</span></p>
                <i className="vf-rule" />
                <h2 id={'title-' + stop.id}><Lines text={stop.continued ? stop.group.label + ',\npart two.' : stop.group.title} from={1} /></h2>
                <p className="vf-body" data-lines="">{stop.continued
                  ? 'Next: ' + stop.features.map(feature => feature.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'
                  : stop.group.blurb}</p>
                <ol className="vf-contents" data-long={stop.features.length > 5}>
                  {stop.features.map((feature, n) => {
                    const target = stops.findIndex(item => item.id === feature.slug)
                    return <li key={feature.slug} className="vf-line" style={{ '--n': 6 + n } as React.CSSProperties}>
                      <a href={'#' + feature.slug} onClick={jump(target)}>
                        <span>{number((stops[target] as Extract<Stop, { kind: 'feature' }>).number)}</span>{feature.label}<Arrow direction="right" />
                      </a>
                    </li>
                  })}
                </ol>
              </div>
              <div className="vf-numeral" aria-hidden="true">{number(stop.groupIndex + 1)}</div>
            </section>
          }
          if (stop.kind !== 'feature') return null
          const { feature } = stop
          return <section key={stop.id} className="vf-stop vf-feature" data-stop="" data-lead="3" {...anchor(i)} {...shown(i)}
            aria-labelledby={'title-' + stop.id}>
            <div className="vf-copy">
              <p className="vf-kicker"><span className="vf-line" style={{ '--n': 0 } as React.CSSProperties}>
                {number(stop.number)} <span>/</span> {feature.label}
                {feature.placeholder && <em> Placeholder</em>}</span>
                <span className="vf-line vf-aside" style={{ '--n': 0 } as React.CSSProperties}>
                  {stop.group.label} <span>/</span> {stop.inGroup + 1} of {stop.group.features.length}</span></p>
              <i className="vf-rule" />
              <h2 id={'title-' + stop.id}><Lines text={feature.title} from={1} /></h2>
              <p className="vf-body" data-lines="">{feature.copy}</p>
              <p className="vf-body vf-short" data-lines="">{feature.short}</p>
              {feature.slug === 'on-device' && <a className="vf-policy vf-line" style={{ '--n': 7 } as React.CSSProperties} href="/privacy">Privacy policy <Arrow /></a>}
            </div>
            {/* Only the static page gives each feature its own handset, and only once it is known to be the static page. */}
            {!motion && ready && <Phone current={screen(feature)} />}
          </section>
        })}

        <section className="vf-stop vf-close" data-stop="" {...anchor(end)} {...shown(end)} aria-labelledby="vf-close-title">
          <div className="vf-copy vf-cover">
            <p className="vf-kicker"><span className="vf-line" style={{ '--n': 0 } as React.CSSProperties}>DVR Extraction Notes <span>/</span> iOS</span></p>
            <h2 id="vf-close-title">
              <span className="vf-line vf-lead" style={{ '--n': 1 } as React.CSSProperties}>Ready for</span>
              <Lines text={'your next\nextraction.'} from={2} />
            </h2>
            <i className="vf-rule" />
            <div className="vf-lede">
              <p className="vf-body"><span className="vf-line" style={{ '--n': 3 } as React.CSSProperties}>Try a case in the live demo or join the beta to use DVREN on your iPhone.</span></p>
              <div className="vf-line" style={{ '--n': 4 } as React.CSSProperties}><Actions beta /></div>
            </div>
          </div>
        </section>

        {/* After the copy in the document, so the tab order is copy, then the phone, then the ring. */}
        {motion && <Phone pinned current={on(current)!} next={upcoming} beat={active}
          zoomed={zoomed} onZoom={setZoomed} />}
        {motion && <FocusScale stops={stops} active={active} go={go} />}
        {motion && <p className="vf-caption" aria-hidden="true">
          {current.kind === 'hero' || current.kind === 'close' ? 'Full walkthrough'
            : on(current)!.clip ? 'Screen recording' : on(current)!.poster ? 'Still from the app' : 'Not captured yet'}
          <span>/</span>Tap to enlarge
        </p>}
        {motion && <p className="vf-reader" aria-live="polite">{tour && current.kind === 'feature'
          ? 'Feature ' + current.number + ' of ' + total + ', ' + current.feature.label : ''}</p>}
      </div>

      {motion && <div aria-hidden="true" className="vf-marks">
        {stops.map((stop, i) => <div id={stop.id} key={stop.id} data-mark="" style={{ '--at': scheme.at[i] } as React.CSSProperties}>
          {i === 1 && <span id="features" className="vf-alias" />}
        </div>)}
      </div>}
    </div>

    <footer className="vf-footer">
      <nav aria-label="Site">
        <a href="/features">All features</a>
        <a href="/demo">Live demo</a>
        <a href="/beta">Join the beta</a>
        <a href="/roadmap">Roadmap</a>
        <a href="/privacy">Privacy</a>
        <a href="#start" onClick={jump(0)}>Back to top <Arrow direction="up" /></a>
      </nav>
      <p>FVA Development</p>
      <div className="vf-wordmark" aria-hidden="true">DVREN</div>
    </footer>
  </main>
}
