'use client'

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Catalog } from './catalog'
import { capture, number } from './chapters'
import { usePosters } from './FeatureRecording'

type Props = {
  catalog: Catalog
  /** The channel the visitor was last on, so the wall opens on its page. */
  current?: string
  onPick: (slug: string) => void
  onPreview?: (slug?: string) => void
  /** Viewport point of the tile under attention, for the camera. */
  onAttend?: (point?: { x: number; y: number }) => void
}

/**
 * The recorder's multi-view: one page per group, one tile per channel. Pages
 * keep the wall one screen tall however many features the catalog holds.
 */
export function Wall({ catalog, current, onPick, onPreview, onAttend }: Props) {
  const home = Math.max(0, catalog.groups.findIndex(group => group.features.some(feature => feature.slug === current)))
  const poster = usePosters()
  const [page, setPage] = useState(home)
  useEffect(() => setPage(home), [home])
  const group = catalog.groups[page]
  const first = catalog.features.indexOf(group.features[0])

  const turn = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    event.stopPropagation()
    const next = (page + step + catalog.groups.length) % catalog.groups.length
    setPage(next)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus()
  }
  const attend = (element?: HTMLElement) => {
    const box = element?.getBoundingClientRect()
    onAttend?.(box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined)
  }

  return <div className="w-wall" data-wall="">
    <div className="w-pages" role="tablist" aria-label="Channel groups" onKeyDown={turn}>
      {catalog.groups.map((item, i) =>
        <button type="button" role="tab" key={item.id} id={'page-' + item.id} aria-selected={i === page}
          aria-controls="w-wall-page" tabIndex={i === page ? 0 : -1} onClick={() => setPage(i)}>
          <span>{number(i + 1)}</span>{item.title}<small>{item.features.length}</small>
        </button>)}
    </div>
    <div className="w-tiles" id="w-wall-page" role="tabpanel" aria-labelledby={'page-' + group.id}
      style={{ '--count': group.features.length } as CSSProperties} key={group.id}
      onMouseLeave={() => { onPreview?.(); attend() }}>
      {group.features.map((feature, n) => {
        const src = poster(capture(feature).image)
        return <a key={feature.slug} href={'#' + feature.slug} className="w-tile" data-empty={!src}
          aria-current={feature.slug === current ? 'true' : undefined}
          onClick={event => {
            if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
            event.preventDefault()
            onPick(feature.slug)
          }}
          onMouseEnter={event => { onPreview?.(feature.slug); attend(event.currentTarget) }}
          onFocus={event => { onPreview?.(feature.slug); attend(event.currentTarget) }}
          onBlur={() => { onPreview?.(); attend() }}>
          <span className="w-feed">{src && <img src={src} alt="" loading="lazy" draggable={false} />}</span>
          <span className="w-osd"><b>CH {number(first + n + 1)}</b>{feature.label}</span>
        </a>
      })}
    </div>
    <p className="w-wall-count">{number(page + 1)} / {number(catalog.groups.length)} <span>·</span> {catalog.features.length} channels</p>
  </div>
}
