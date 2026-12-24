'use client'

import type { MouseEvent } from 'react'
import { focalLength, number, type Stop } from './catalog'

type Props = {
  stops: Stop[]
  active: number
  go: (index: number) => void
}

/**
 * The tour's index is the lens's own focus ring: the engraved sleeve in the
 * 3D scene turns one notch per feature under a fixed mark. This is the same
 * list as links, laid over the ring row for row, so it can be clicked, tabbed
 * and read aloud, and it is what shows when the canvas cannot.
 */
export function FocusScale({ stops, active, go }: Props) {
  const features = stops.filter(stop => stop.kind === 'feature')
  const groups = stops.filter(stop => stop.kind === 'group' && !stop.continued).length
  const current = stops[active]
  const count = current.kind === 'feature' ? current.number
    : current.kind === 'group' ? (stops[active + 1] as Extract<Stop, { kind: 'feature' }>).number : 0
  const nextGroup = stops.findIndex((stop, i) => i > active && stop.kind === 'group' && !stop.continued)

  const jump = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    go(index)
  }

  return <nav className="vf-scale" aria-label="Tour progress">
    <ol className="vf-drum">
      {stops.map((stop, i) => stop.kind === 'hero' || stop.kind === 'close' ? null :
        <li key={stop.id} style={{ '--i': i } as React.CSSProperties} data-near={Math.abs(i - active) <= 3}>
          <a href={'#' + stop.id} onClick={jump(i)} tabIndex={Math.abs(i - active) <= 3 ? 0 : -1}
            className={stop.kind === 'group' ? 'vf-row vf-row-group' : 'vf-row'}
            aria-current={active === i ? 'step' : undefined}>
            {stop.kind === 'group'
              ? stop.continued ? <>{stop.group.label}, continued</> : <>{stop.group.label} <b>{focalLength(stop.groupIndex, groups)} mm</b></>
              : <><span>{number(stop.number)}</span> {stop.feature.label}</>}
          </a>
        </li>)}
    </ol>
    <i className="vf-index" aria-hidden="true" />
    <div className="vf-readout">
      <span aria-live="polite"><b>{number(count)}</b> / {number(features.length)}
        <span className="vf-reader"> {current.kind === 'feature' ? current.feature.label : current.kind === 'group' ? current.group.label : ''}</span></span>
      <div className="vf-step">
        <a href={'#' + stops[active - 1]?.id} onClick={jump(active - 1)} aria-label="Previous">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M17 10H3m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
        <a href={'#' + stops[active + 1]?.id} onClick={jump(active + 1)} aria-label="Next">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
      {nextGroup > 0 && <a className="vf-skip" href={'#' + stops[nextGroup].id} onClick={jump(nextGroup)} aria-label="Next part">
        <span>Next part</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M3 4l6 6-6 6m7-12 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>}
    </div>
  </nav>
}
