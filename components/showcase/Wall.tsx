'use client'

import { useState, type CSSProperties } from 'react'
import type { Catalog } from './catalog'
import { capture, number } from './chapters'
import { usePosters } from './FeatureRecording'

type Props = {
  catalog: Catalog
  /** The channel the visitor was last on. */
  current?: string
  onPick: (slug: string) => void
  onPreview?: (slug?: string) => void
  /** Viewport point of the tile under attention, for the camera. */
  onAttend?: (point?: { x: number; y: number }) => void
  /** Tiles fetch their thumbnails only once the wall is near or open. */
  armed?: boolean
}

/**
 * The recorder's multi-view of the whole catalog: every channel on one
 * screen, in order. The group keys do not page it, they pick a group out and
 * dim the rest, so the count never changes what the wall is.
 */
export function Wall({ catalog, current, onPick, onPreview, onAttend, armed = true }: Props) {
  const poster = usePosters()
  const [picked, setPicked] = useState<string>()
  const attend = (element?: HTMLElement) => {
    const box = element?.getBoundingClientRect()
    onAttend?.(box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined)
  }
  const leave = () => { onPreview?.(); attend() }

  // Rows for each column count the stylesheet uses, so a tile's height can be set from the room there is.
  const count = catalog.features.length
  const rows = { '--r8': Math.ceil(count / 8), '--r6': Math.ceil(count / 6), '--r4': Math.ceil(count / 4) } as CSSProperties
  return <div className="w-wall" data-wall="" style={rows}>
    <div className="w-pages" role="group" aria-label="Pick out a group">
      <button type="button" aria-pressed={!picked} onClick={() => setPicked(undefined)}>All<small>{catalog.features.length}</small></button>
      {catalog.groups.map((group, i) =>
        <button type="button" key={group.id} aria-pressed={picked === group.id}
          onClick={() => setPicked(picked === group.id ? undefined : group.id)}>
          <span>{number(i + 1)}</span>{group.title}<small>{group.features.length}</small>
        </button>)}
    </div>
    <div className="w-tiles" onMouseLeave={leave}>
      {catalog.groups.map((group, g) => group.features.map(feature => {
        const name = capture(feature).image
        const src = poster(name) && '/showcase/screens/thumbs/' + name + '.webp'
        const channel = catalog.features.indexOf(feature) + 1
        return <a key={feature.slug} href={'#' + feature.slug} className="w-tile" data-empty={!src}
          data-dim={!!picked && picked !== group.id}
          aria-current={feature.slug === current ? 'true' : undefined}
          aria-label={'Channel ' + channel + ', ' + feature.label + ', ' + group.title}
          onClick={event => {
            if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
            event.preventDefault()
            onPick(feature.slug)
          }}
          onMouseEnter={event => { onPreview?.(feature.slug); attend(event.currentTarget) }}
          onFocus={event => { onPreview?.(feature.slug); attend(event.currentTarget) }}
          onBlur={leave}>
          <span className="w-feed">{src && armed && <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />}</span>
          <span className="w-osd"><b>CH {number(channel)}</b><i>{number(g + 1)}</i><em>{feature.label}</em></span>
        </a>
      }))}
    </div>
  </div>
}
