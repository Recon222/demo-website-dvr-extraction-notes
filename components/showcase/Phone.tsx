import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { capture, type Chapter } from './chapters'
import { FeatureRecording, usePosters } from './FeatureRecording'

/** One tile of the multi-view a group opener shows on the handset. */
export type Tile = { src?: string; tag: string; label: string; seen?: boolean; picked?: boolean }

type PhoneProps = {
  /** The feature on screen. Without one the handset plays the app walkthrough. */
  chapter?: Chapter
  second: boolean
  live: boolean
  slot?: number
  expanded: boolean
  onExpand: (slug?: string) => void
  /** Channel plate printed above the handset once the camera is on it. */
  plate?: string
  /** The channel tag, such as `CH 08`, shown on the slate of a feature with no capture yet. */
  tag?: string
  /** Channels of the group opener nearest the picture, first one picked. */
  tiles?: Tile[]
  /** Title of that group, for the spare cell of its multi-view. */
  group?: string
  /** Nothing plays by itself: reduced motion or the reading mode. */
  still?: boolean
}

/** The split a recorder would choose for a number of channels: 2x1, 2x2, 3x2 or 3x3. */
export function split(count: number) {
  const cols = count <= 4 ? 2 : 3
  return { cols, rows: Math.max(1, Math.ceil(Math.min(count, 9) / cols)) }
}

const WALKTHROUGH = 'walkthrough'

function pose(from: DOMRect, to: DOMRect) {
  return `translate3d(${from.left - to.left}px,${from.top - to.top}px,0) scale(${from.width / to.width})`
}

/**
 * The outer box never leaves the tour's layout. Its inner viewport becomes
 * fixed while enlarged. Moving the frame, rather than moving a video into a
 * second tree, preserves both the decoder and the user's playback position.
 */
export function Phone({ chapter, second, live, slot, expanded, onExpand, plate, tag, tiles, group, still }: PhoneProps) {
  const slug = chapter?.slug ?? WALKTHROUGH
  const label = chapter?.label ?? 'App walkthrough'
  const poster = usePosters()
  const first = chapter ? capture(chapter) : { image: WALKTHROUGH, alt: 'DVREN on an iPhone, moving from the case list through a visit to the report.' }
  const shot = chapter && second ? capture(chapter, true) : first
  const src = poster(shot.image) ?? poster(first.image)
  const recording = !second && (live || expanded)
  // The outgoing screen stays under the incoming one while it fades in.
  const [under, setUnder] = useState(src)
  useEffect(() => {
    const timer = setTimeout(() => setUnder(src), 420)
    return () => clearTimeout(timer)
  }, [src])
  const staticView = still ?? slot === undefined
  const grid = split(tiles?.length ?? 0)
  const at = Math.max(0, tiles?.findIndex(tile => tile.picked) ?? 0)
  const [detail, setDetail] = useState(false)
  const [closing, setClosing] = useState(false)
  const outer = useRef<HTMLDivElement>(null)
  const pan = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLAnchorElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  const source = useRef<DOMRect | null>(null)
  const restore = useRef(false)

  const close = useCallback(() => {
    source.current = frame.current!.getBoundingClientRect()
    setClosing(true)
  }, [])

  useLayoutEffect(() => {
    if (!expanded) {
      if (restore.current) trigger.current?.focus({ preventScroll: true })
      restore.current = false
      return
    }
    restore.current = true
    dismiss.current?.focus({ preventScroll: true })
    const stage = outer.current!.closest<HTMLElement>('[data-stage]')!
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.fullscreenElement) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      }
      if (event.key !== 'Tab') return
      // Keep the native media controls' internal tab order intact.
      const items = Array.from(stage.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), video[controls], [tabindex="0"]'
      )).filter(el => !el.closest('[inert]') && el.getClientRects().length)
      const first = items[0], last = items[items.length - 1]
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [expanded, close])

  useLayoutEffect(() => {
    if (!expanded) return
    const viewport = pan.current!
    const handset = frame.current!
    const finish = () => {
      setDetail(false)
      setClosing(false)
      onExpand()
    }
    const start = source.current
    source.current = null
    if (!closing) {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
      viewport.scrollTop = 0
    }
    if (staticView || !handset.animate) {
      if (closing) finish()
      return
    }
    const target = handset.getBoundingClientRect()
    const from = start ? pose(start, target) : 'none'
    const to = closing ? pose(outer.current!.getBoundingClientRect(), target) : 'none'
    const motion = handset.animate(
      { transform: [from, to] },
      { duration: closing ? 340 : 540, easing: 'cubic-bezier(.2,.78,.2,1)', fill: 'both' }
    )
    if (closing) motion.onfinish = finish
    return () => motion.cancel()
  }, [expanded, closing, detail, staticView, onExpand])

  return <div ref={outer} className="cal-phone" data-phone="" data-pose={slot ? slot % 4 : 0}
    data-open={expanded} data-detail={detail} data-closing={closing}>
    {plate && !expanded && <div className="w-plate" aria-hidden="true"><i />{plate}</div>}
    <div className="cal-lens">
      {expanded && <div className="cal-tools">
        <button type="button" ref={dismiss} className="cal-dismiss" aria-label="Close enlarged screen"
          onClick={close}>
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none">
            <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" onClick={() => {
          source.current = frame.current!.getBoundingClientRect()
          setDetail(value => !value)
        }}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="8.25" cy="8.25" r="6.4" />
            <path d={'M13 13l5 5M5.5 8.25H11' + (detail ? '' : 'M8.25 5.5V11')} />
          </svg>
          {detail ? 'Fit screen' : 'Zoom in'}
        </button>
      </div>}
      {expanded && !detail && <div className="cal-caption">
        <div className="cal-kicker">{label}</div>
        <strong>{chapter ? chapter.keys[Number(second)] : 'From request to report'}</strong>
        <p>{chapter ? (second ? chapter.detail : chapter).short : 'One visit, start to finish, as it looks in the app.'}</p>
      </div>}
      <div className="cal-pan" ref={pan} tabIndex={detail ? 0 : undefined}
        aria-label={detail ? 'Scroll enlarged screen' : undefined}
        onClick={event => { if (expanded && event.target === event.currentTarget) close() }}>
        <div className="cal-view" ref={frame}>
          <div className="cal-tilt">
            <div className="cal-device">
              <i className="cal-back" />
              <i className="cal-track" />
              <i className="cal-side">
                <i className="cal-switch" /><i className="cal-up-key" />
                <i className="cal-down-key" /><i className="cal-power-key" />
              </i>
              <div className="cal-bezel">
                <div className="cal-display" data-screen={slug}>
                  {under && under !== src && <img key={under} src={under} alt="" width={603} height={1311} draggable={false} />}
                  {src ? <img key={src} className="w-screen" src={src} data-zoom={second && shot.image === first.image && !expanded}
                    alt={shot.alt} width={603} height={1311}
                    loading={staticView ? 'lazy' : 'eager'} draggable={false} />
                    : <div key={slug} className="w-slate w-screen" role="img" aria-label={label + ': screen capture to come.'}>
                      <b>{tag}</b><span>{label}</span><i>Capture to come</i>
                    </div>}
                  {recording && <FeatureRecording slug={slug} expanded={expanded} staticView={staticView} loop={!chapter} />}
                  {tiles && !expanded && <div className="w-multi" aria-hidden="true"
                    style={{ '--cols': grid.cols, '--rows': grid.rows, '--cells': grid.cols * grid.rows, '--c': at % grid.cols, '--r': Math.floor(at / grid.cols) } as CSSProperties}>
                    <div>
                      {tiles.slice(0, 9).map((tile, n) => <span key={tile.tag} style={{ '--i': n } as CSSProperties}
                        className={[tile.src ? '' : 'w-idle', tile.seen ? 'w-seen' : '', tile.picked ? 'w-picked' : ''].join(' ')}>
                        {tile.src && <img src={tile.src} alt="" loading="lazy" draggable={false} />}<b>{tile.tag}</b>{!tile.src && <em>{tile.label}</em>}</span>)}
                      {Array.from({ length: Math.max(0, grid.cols * grid.rows - tiles.length) }, (_, n) =>
                        <span key={n} style={{ '--i': tiles.length + n } as CSSProperties} className={n ? 'w-idle w-off' : 'w-idle w-card'}>{n ? <b>No signal</b> : <><b>{tiles.length} channels</b><em>{group}</em></>}</span>)}
                    </div>
                  </div>}
                </div>
              </div>
            </div>
          </div>
          <a className="cal-trigger" href={src ?? '#' + slug} aria-label={'Enlarge ' + label + ' screen'} ref={trigger}
            aria-haspopup="dialog" hidden={expanded} inert={!live && !staticView} onClick={event => {
              event.preventDefault()
              source.current = frame.current!.getBoundingClientRect()
              onExpand(slug)
            }}>
            <span className="cal-enlarge"><span>Tap to enlarge</span><span>Enlarge screen</span>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 18 18" fill="none">
                <path d="M3 7V3h4m4 0h4v4m0 4v4h-4m-4 0H3v-4"
                  stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
}
