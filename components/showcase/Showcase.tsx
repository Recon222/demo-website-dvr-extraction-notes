'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react'
import { site, type Stop } from './catalog'
import { capture, number, type Chapter } from './chapters'
import { CameraRig } from './camera/CameraRig'
import { NextRecording, usePosters } from './FeatureRecording'
import { Narration } from './Narration'
import { Phone, type Tile } from './Phone'
import { useScrub } from './useScrub'
import { Wall } from './Wall'
import './phone.css'
import './watch.css'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const order = (n: number) => ({ '--n': n }) as CSSProperties

function Arrow({ direction = 'out' }: { direction?: 'down' | 'up' | 'out' | 'left' | 'right' }) {
  return <svg aria-hidden="true" className={'cal-arrow cal-' + direction} width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function Actions({ beta = false, onAttend }: { beta?: boolean; onAttend?: (point?: { x: number; y: number }) => void }) {
  const attend = (event: { currentTarget: HTMLElement }) => {
    const box = event.currentTarget.getBoundingClientRect()
    onAttend?.({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }
  const release = () => onAttend?.()
  const watch = { onMouseEnter: attend, onFocus: attend, onMouseLeave: release, onBlur: release }
  return <div className="cal-actions w-in" style={order(6)}>
    <a className="cal-key" data-hot={!beta} href="/demo" {...watch}>Try the demo <Arrow /></a>
    <a className="cal-key" data-hot={beta} href="/beta" {...watch}>Join the beta</a>
  </div>
}

/** Each line rises out of its own mask, one after the other. */
function Lines({ text, from = 1 }: { text: string; from?: number }) {
  return <>{text.split('\n').map((line, i) =>
    <span className="w-line" key={i} style={order(from + i)}><span>{line}</span></span>)}</>
}

/** The group opener nearest a stop: the one it is, the one it leads to, or the one it came from. */
function opener(stops: readonly Stop[], at: number) {
  for (const i of [at, at + 1, at - 1]) if (stops[i]?.kind === 'group') return i
  return -1
}

export default function Showcase() {
  const catalog = site
  const poster = usePosters()
  const { stops, features, groups } = catalog
  const ids = useMemo(() => stops.map(stop => stop.id), [stops])
  const { root, active, motion, ready, go, still, setStill, subscribe } = useScrub(ids)
  const [selection, setSelection] = useState<Record<string, boolean>>({})
  const [expandedSlug, setExpandedSlug] = useState<string>()
  const [preview, setPreview] = useState<string>()
  const [attention, setAttention] = useState<{ x: number; y: number }>()
  const [indexOpen, setIndexOpen] = useState(false)
  const expanded = !!expandedSlug
  const index = useRef<HTMLDialogElement>(null)
  const end = stops.length - 1
  const stop = stops[active]
  const bySlug = useMemo(() => Object.fromEntries(features.map(feature => [feature.slug, feature])), [features])

  // The feature the visitor is on, or was last on: the wall and the matrix keep it marked.
  let recent: Chapter | undefined
  for (let i = active; i >= 0 && !recent; i--) {
    const s = stops[i]
    if (s.kind === 'feature') recent = s.chapter
  }
  const channel = recent ? features.indexOf(recent) + 1 : 0
  // Multi-view tiles are small: thumbnails, except the first, which grows to full screen.
  const thumb = (feature: Chapter, full: boolean) => {
    const name = capture(feature).image
    return poster(name) && (full ? poster(name) : '/showcase/screens/thumbs/' + name + '.webp')
  }
  const near = opener(stops, active)
  const nearStop = near >= 0 ? stops[near] as Extract<Stop, { kind: 'group' }> : undefined
  const nearGroup = nearStop?.group
  const tiles: Tile[] | undefined = nearStop?.group.features.map((feature, n) => ({
    src: thumb(feature, n === nearStop.from), tag: 'CH ' + number(features.indexOf(feature) + 1), label: feature.label,
    seen: n < nearStop.from, picked: n === nearStop.from,
  }))

  // Under an opener's multi-view the handset keeps what it was showing: the
  // walkthrough after the hero, the last channel of the group before.
  const prior = stops[active - 1]
  const before = prior?.kind === 'feature' ? prior.chapter : undefined
  // What the handset shows at this stop.
  const onScreen: Chapter | undefined = stop.kind === 'feature' ? stop.chapter
    : stop.kind === 'group' ? before
    : stop.kind === 'wall' ? bySlug[preview ?? ''] ?? recent
    : undefined
  // The walkthrough holds on its poster until the camera has finished its power-on sweep.
  const [rolling, setRolling] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setRolling(true), 4200)
    return () => clearTimeout(timer)
  }, [])
  // At the close it holds its poster too: a case list beside the last call to action.
  const live = stop.kind === 'feature' || (!onScreen && rolling && stop.kind !== 'wall' && stop.kind !== 'close') || (stop.kind === 'wall' && !!preview)
  const plate = stop.kind === 'feature' ? 'CH ' + number(stop.channel) + ' · ' + stop.chapter.label
    : stop.kind === 'group' ? 'Multi-view · ' + stop.group.title
    : stop.kind === 'wall' && onScreen ? 'CH ' + number(features.indexOf(onScreen) + 1) + ' · ' + onScreen.label
    : undefined
  const upNext = stops.slice(active + 1).find(s => s.kind === 'feature') as Extract<Stop, { kind: 'feature' }> | undefined

  useEffect(() => {
    const stage = root.current?.querySelector<HTMLElement>('[data-stage]')
    if (!stage || !motion) return
    return subscribe(({ position }) => {
      // The multi-view on the handset: it fades in on the way to an opener,
      // then its first tile grows to full screen on the way to the feature.
      const k = opener(stops, Math.round(position))
      const x = k < 0 ? -1 : position - k
      // It comes up late in the approach, as the camera's light reaches the glass.
      stage.style.setProperty('--grid', (k < 0 ? 0 : clamp((x + 0.34) / 0.3)).toFixed(3))
      stage.style.setProperty('--hold', (k < 0 ? 0 : 1 - clamp((x - 0.86) / 0.12)).toFixed(3))
      stage.style.setProperty('--pick', (k < 0 ? 0 : clamp((x - 0.12) / 0.7)).toFixed(3))
      // The channel counter rolls with the scroll.
      const i = Math.floor(position)
      const count = (n: number) => {
        const s = stops[Math.min(end, n)]
        return s.kind === 'feature' ? s.channel : s.kind === 'group' ? features.indexOf(s.group.features[s.from]) + 1 : s.kind === 'start' ? 1 : features.length
      }
      stage.style.setProperty('--ch', (count(i) + (count(i + 1) - count(i)) * (position - i)).toFixed(3))
    })
  }, [root, motion, subscribe, stops, features, end])

  useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || expanded || index.current?.open || event.target instanceof HTMLInputElement ||
          event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if ((event.target as HTMLElement).closest?.('.w-cells')) return
      event.preventDefault()
      go(Math.min(end, Math.max(0, active + (event.key === 'ArrowLeft' ? -1 : 1))))
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [active, go, end, expanded])

  function jump(to: number) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      go(to)
    }
  }
  const pick = (slug: string) => {
    index.current?.close()
    setPreview(undefined)
    setAttention(undefined)
    go(catalog.at[slug])
  }

  const anchor = (i: number) => motion ? { 'data-stop': '' } : { id: stops[i].id, 'data-mark': '', 'data-stop': '' }
  const hidden = (i: number) => expanded || (motion && active !== i)
  const cells = useRef<HTMLDivElement>(null)
  // The matrix is one tab stop. Arrow keys move between its cells.
  const rove = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    event.stopPropagation()
    const all = Array.from(cells.current!.querySelectorAll<HTMLElement>('a'))
    all[Math.min(all.length - 1, Math.max(0, all.indexOf(document.activeElement as HTMLElement) + step))]?.focus()
  }
  const tabbed = stop.kind === 'feature' ? stop.chapter : stop.kind === 'group' ? stop.group.features[0] : recent ?? features[0]
  const expandedLabel = expandedSlug ? bySlug[expandedSlug]?.label ?? 'App walkthrough' : undefined

  return <main ref={root} className="cal w" data-moving={motion} data-ready={ready} data-expanded={expandedSlug}
    data-active={active} data-kind={stop.kind} data-ended={active === end}>
    <header className="cal-header w-header" inert={expanded}>
      <a className="cal-logo" href="#start" onClick={jump(0)} aria-label="DVREN home">
        <img src="/showcase/icon.webp" width={40} height={40} alt="" />DVREN
      </a>
      <button type="button" className="w-open" aria-haspopup="dialog" onClick={() => { setIndexOpen(true); index.current?.showModal() }}>
        <span className="w-grid-icon" aria-hidden="true"><i /><i /><i /><i /></span>Channels
      </button>
      <a href="/demo">Live demo</a>
      <a href="/beta">Join the beta <Arrow /></a>
    </header>

    {/* Outside the stage, so the header never paints over it. */}
    <Narration slug={expandedSlug && bySlug[expandedSlug] ? expandedSlug : stop.kind === 'feature' ? stop.id : ''} expanded={expanded} />

    <dialog className="w-index" ref={index} aria-label="All channels"
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className="w-index-panel">
        <div className="w-index-head">
          <div className="cal-kicker">All channels</div>
          <button type="button" className="w-x" onClick={() => index.current?.close()} aria-label="Close channels">
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none">
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <Wall catalog={catalog} current={recent?.slug} onPick={pick} armed={indexOpen} />
        <div className="w-index-foot">
          <a href="/demo">Live demo <Arrow /></a><a href="/beta">Join the beta <Arrow /></a>
          {ready && <button type="button" className="w-static" aria-pressed={still} onClick={() => {
            index.current?.close()
            history.replaceState(null, '', '#' + stop.id)
            setStill(!still)
          }}>Static view <span>{still ? 'On' : 'Off'}</span></button>}
        </div>
      </div>
    </dialog>

    <div className="cal-stage" data-stage="" role={expanded ? 'dialog' : undefined}
      aria-modal={expanded || undefined}
      aria-label={expanded ? 'Enlarged DVREN screen · ' + expandedLabel : undefined}>
      <div className="w-grid" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="w-ceiling" aria-hidden="true"><i /></div>
      <div className="w-pool" aria-hidden="true" />
      <CameraRig stops={stops} active={active} subscribe={subscribe} attention={attention} />
      <div className="w-telemetry" data-telemetry="" aria-hidden="true">
        <span>Pan</span><b data-pan="">+000°</b><span>Tilt</span><b data-tilt="">058°</b><span>IR</span><b data-ir="">Off</b>
      </div>

      {stops.map((item, i) => {
        if (item.kind === 'start') return <section key={item.id} className="w-stop w-home" {...anchor(i)} inert={hidden(i)}>
          {/* The title block of a drawing: what this is, and its sheets. */}
          <div className="w-block">
            <div className="cal-kicker w-in" style={order(0)}>DVR Extraction Notes <span>/</span> iOS</div>
            <ol className="w-sheets w-in" style={order(1)}>
              {groups.map((group, g) => <li key={group.id}>
                <a href={'#group-' + group.id} onClick={jump(catalog.at['group-' + group.id])}>
                  <b>{number(g + 1)}</b><span>{group.title}</span><i>{number(group.features.length)} CH</i>
                </a>
              </li>)}
            </ol>
            <div className="w-tally w-in" style={order(2)}><span>{features.length} channels</span><span>{groups.length} groups</span><span>On device</span></div>
          </div>
          <h1 className="w-headline">
            <span className="w-pre w-in" style={order(2)}>DVR extractions</span>
            <Lines text={'From request\nto report.'} from={3} />
          </h1>
          <div className="w-lede">
            <p className="w-in" style={order(5)}>Document each camera, check the DVR clock and build your report on site.</p>
            <Actions onAttend={setAttention} />
            <a className="cal-explore w-in" style={order(7)} href={'#' + stops[1].id} onClick={jump(1)}><Arrow direction="down" /> Start the tour</a>
          </div>
        </section>

        if (item.kind === 'group') {
          const rest = item.group.features.slice(item.from)
          return <section key={item.id} className="w-stop w-group" {...anchor(i)}
            aria-labelledby={'title-' + item.id} inert={hidden(i)}>
            {!motion && i === 1 && <span id="features" className="cal-alias" />}
            <div className="w-copy">
              <div className="cal-kicker w-in" style={order(0)}>Group {number(item.index + 1)} <span>/</span> {item.from ? 'continued' : number(groups.length)}</div>
              <div className="w-numeral" aria-hidden="true"><Lines text={number(item.index + 1)} from={0} /></div>
              <h2 id={'title-' + item.id}><Lines text={item.group.title} /></h2>
              <p className="w-in" style={order(3)}>{item.from
                ? item.from + ' of ' + item.group.features.length + ' watched. ' + rest.length + ' to go.'
                : item.group.line}</p>
              <ol className="w-lineup w-in" style={order(4)} data-long={rest.length > 4}>
                {rest.map(feature =>
                  <li key={feature.slug}><a href={'#' + feature.slug} onClick={jump(catalog.at[feature.slug])}>
                    <b>CH {number(features.indexOf(feature) + 1)}</b>{feature.label}</a></li>)}
              </ol>
            </div>
          </section>
        }

        if (item.kind === 'feature') {
          const { chapter } = item
          const second = !!selection[chapter.slug]
          const content = second ? chapter.detail : chapter
          const last = stops[i + 1].kind === 'wall'
          return <section key={item.id} className="w-stop w-feature" data-first={item.first} {...anchor(i)}
            aria-labelledby={'title-' + chapter.slug} inert={hidden(i)}>
            <div className="w-copy">
              <div className="cal-kicker w-in" style={order(0)}>
                CH {number(item.channel)} <span>/</span> {chapter.label}
              </div>
              <i className="w-rule" aria-hidden="true" />
              <h2 id={'title-' + chapter.slug}><Lines text={chapter.title} /></h2>
              <p className="w-body w-in" style={order(3)} key={Number(second)}>
                <span>{content.copy}</span><span>{content.short}</span>
              </p>
              {last && chapter.slug === 'on-device' && <a className="cal-policy w-in" style={order(4)} href="/privacy">Privacy policy <Arrow /></a>}
              <div className="cal-rocker w-in" style={order(4)} role="group" aria-label={chapter.label + ' views'}>
                {chapter.keys.map((text, n) =>
                  <button type="button" key={text} aria-pressed={n === Number(second)}
                    onClick={() => setSelection(s => ({ ...s, [chapter.slug]: n === 1 }))}>{text}</button>)}
              </div>
            </div>
          </section>
        }

        if (item.kind === 'wall') return <section key={item.id} className="w-stop w-channels" {...anchor(i)}
          aria-labelledby="title-channels" inert={hidden(i)}>
          <div className="w-copy">
            <div className="cal-kicker w-in" style={order(0)}>All channels <span>/</span> {number(features.length)}</div>
            <h2 id="title-channels"><Lines text="Every channel." /></h2>
            <div className="w-in" style={order(2)}>
              <Wall catalog={catalog} current={recent?.slug} onPick={pick} armed={!motion || active >= i - 2}
                onPreview={motion ? setPreview : undefined} onAttend={motion ? setAttention : undefined} />
            </div>
          </div>
        </section>

        return <section key={item.id} className="w-stop w-close" {...anchor(i)} inert={hidden(i)}>
          <div className="w-copy">
            <div className="cal-kicker w-in" style={order(0)}>DVR Extraction Notes <span>/</span> iOS</div>
            <h2><Lines text={'Your next\nextraction.'} /></h2>
            <p className="w-in" style={order(4)}>Try a case in the live demo or join the beta to use DVREN on your iPhone.</p>
            <Actions beta onAttend={setAttention} />
          </div>
          <footer className="w-in" style={order(6)}><span>FVA Development</span><a href="/privacy">Privacy</a><a href="/roadmap">Roadmap</a>
            <a href="#start" onClick={jump(0)}>Back to top <Arrow direction="up" /></a></footer>
        </section>
      })}

      <Phone chapter={onScreen} second={stop.kind === 'feature' && !!selection[stop.chapter.slug]}
        live={live} expanded={expanded} onExpand={setExpandedSlug} still={!motion}
        slot={stop.kind === 'feature' ? stop.channel : 0} plate={plate} tiles={tiles} group={nearGroup?.title}
        tag={onScreen ? 'CH ' + number(features.indexOf(onScreen) + 1) : undefined} />
      {motion && <NextRecording slug={upNext?.chapter.slug} />}

      {motion && <nav className="w-matrix" inert={expanded} aria-label="Tour progress" data-shown={stop.kind === 'feature' || stop.kind === 'group'}>
        <div className="w-cells" ref={cells} onKeyDown={rove}>
          {groups.map(group => <div key={group.id} data-on={group === (stop.kind === 'group' ? stop.group : stop.kind === 'feature' ? stop.group : undefined)}>
            {group.features.map(feature => {
              const n = features.indexOf(feature) + 1
              return <a key={feature.slug} href={'#' + feature.slug} onClick={jump(catalog.at[feature.slug])}
                aria-label={'Go to channel ' + n + ', ' + feature.label} tabIndex={feature === tabbed ? 0 : -1}
                aria-current={stop.kind === 'feature' && stop.chapter === feature ? 'step' : undefined}
                data-past={catalog.at[feature.slug] < active}><span>CH {number(n)} · {feature.label}</span></a>
            })}
          </div>)}
        </div>
        <span className="w-readout" aria-live="polite">
          <span aria-hidden="true">CH <span className="w-reel"><span>{features.map((_, n) => <i key={n}>{number(n + 1)}</i>)}</span></span> / {number(features.length)}</span>
          <span className="cal-reader">{stop.kind === 'feature' ? 'Channel ' + stop.channel + ' of ' + features.length + ', ' + stop.chapter.label : stop.kind === 'group' ? 'Group ' + stop.group.title : ''}</span>
        </span>
        <div className="cal-skip">
          <a href={'#' + stops[Math.max(0, active - 1)].id} onClick={jump(Math.max(0, active - 1))} aria-label="Previous stop"><Arrow direction="left" /></a>
          <a href={'#' + stops[Math.min(end, active + 1)].id} onClick={jump(Math.min(end, active + 1))} aria-label="Next stop"><Arrow direction="right" /></a>
        </div>
      </nav>}
    </div>

    {motion && <div aria-hidden="true" className="cal-markers">{stops.map((item, i) =>
      <div id={item.id} key={item.id} data-mark="" data-kind={item.kind} data-next={stops[i + 1]?.kind}>
        {i === 1 && <span id="features" className="cal-alias" />}
      </div>)}</div>}
  </main>
}
