import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { preview, screenPath, type Chapter } from './chapters'
import { FeatureRecording } from './FeatureRecording'

type PhoneProps = {
  chapter: Chapter
  second: boolean
  live: boolean
  slot?: number
  expanded: boolean
  onExpand: (slug?: string) => void
}

function pose(from: DOMRect, to: DOMRect) {
  return `translate3d(${from.left - to.left}px,${from.top - to.top}px,0) scale(${from.width / to.width})`
}

/**
 * The outer box never leaves the tour's layout. Its inner viewport becomes
 * fixed while enlarged. Moving the frame, rather than moving a video into a
 * second tree, preserves both the decoder and the user's playback position.
 */
export function Phone({ chapter, second, live, slot, expanded, onExpand }: PhoneProps) {
  const normal = chapter.image ?? (chapter === preview ? 'time-calibration' : chapter.slug)
  const image = second ? chapter.detail.image : normal
  const recording = !second && chapter !== preview && (live || expanded)
  const src = screenPath(image)
  const staticView = slot === undefined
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
        <div className="cal-kicker">{chapter.label}</div>
        <strong>{chapter.keys[Number(second)]}</strong>
        <p>{(second ? chapter.detail : chapter).short}</p>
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
                <div className="cal-display" data-screen={chapter.slug}>
                  <img key={src} src={src} data-zoom={second && image === normal && !expanded}
                    alt={second ? chapter.detail.alt : chapter.alt} width={603} height={1311}
                    loading={staticView ? 'lazy' : 'eager'} draggable={false} />
                  {recording && <FeatureRecording slug={chapter.slug} expanded={expanded} staticView={staticView} />}
                </div>
              </div>
            </div>
          </div>
          <a className="cal-trigger" href={src} aria-label={'Enlarge ' + chapter.label + ' screen'} ref={trigger}
            aria-haspopup="dialog" hidden={expanded} inert={!live && !staticView} onClick={event => {
              event.preventDefault()
              source.current = frame.current!.getBoundingClientRect()
              onExpand(chapter.slug)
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
