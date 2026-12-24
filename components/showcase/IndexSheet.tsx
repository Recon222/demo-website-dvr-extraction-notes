'use client'

import { useEffect, useRef } from 'react'
import { pad, type Act } from './catalog'
import type { Timeline } from './timeline'

type IndexProps = {
  acts: Act[]
  timeline: Timeline
  active: number
  open: boolean
  onClose: () => void
  onGo: (stop: number) => void
}

/**
 * Every act and chapter on one sheet, numbered `act.chapter`. A native modal
 * dialog, so focus is held inside it and Escape closes it.
 */
export function IndexSheet({ acts, timeline, active, open, onClose, onGo }: IndexProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      el.querySelector<HTMLElement>('[aria-current]')?.scrollIntoView({ block: 'center' })
    }
    if (!open && el.open) el.close()
  }, [open])

  const stopOf = (id: string) => timeline.stops.findIndex(stop => stop.id === id)
  const link = (id: string) => ({
    href: '#' + id,
    'aria-current': stopOf(id) === active ? ('step' as const) : undefined,
    onClick: (event: React.MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      onClose()
      onGo(stopOf(id))
    },
  })
  let count = 0

  return <dialog ref={dialog} className="pb-index" aria-label="Index of the tour" onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="pb-index-sheet">
      <header>
        <p className="pb-kicker">Index <span>/</span> {timeline.acts} acts <span>/</span> {timeline.chapters} chapters</p>
        <button type="button" className="pb-key" onClick={onClose}>Close</button>
      </header>
      <div className="pb-index-acts">
        {acts.map((act, a) => <section key={act.slug} aria-labelledby={'index-' + act.slug}>
          <h2 id={'index-' + act.slug}><a {...link(act.slug)}><i>{pad(a + 1)}</i>{act.word}</a></h2>
          <ol>
            {act.chapters.map((chapter, c) => {
              count++
              return <li key={chapter.slug}>
                <a {...link(chapter.slug)}>
                  <i>{a + 1}.{c + 1}</i>
                  <span>{chapter.label}</span>
                  <em>{pad(count)}</em>
                </a>
              </li>
            })}
          </ol>
        </section>)}
      </div>
      <footer>
        <a className="pb-key" href="/demo">Try the demo</a>
        <a className="pb-key" data-hot="true" href="/beta">Join the beta</a>
        <a href="/features">All features</a>
        <a href="/roadmap">Roadmap</a>
      </footer>
    </div>
  </dialog>
}
