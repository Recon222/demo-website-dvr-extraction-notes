'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { catalog, chapters, number, stops } from './chapters'
import { Phone } from './Phone'
import { Narration } from './Narration'
import { useTrack } from './useTrack'
import './calibrator.css'

function Arrow({ direction = 'out' }: { direction?: 'down' | 'up' | 'out' | 'left' | 'right' }) {
  return <svg aria-hidden="true" className={'cal-arrow cal-' + direction} width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

function Actions({ beta = false }: { beta?: boolean }) {
  return <div className="cal-actions">
    <a className="cal-key" data-hot={!beta} href="/demo">Try the demo <Arrow /></a>
    <a className="cal-key" data-hot={beta} href="/beta">Join the beta</a>
  </div>
}

function Instrument() {
  return <>
    <div className="cal-art" aria-hidden="true">
      <div className="cal-plate">
        <div className="cal-outer" />
        <div className="cal-inner" />
        <div className="cal-shine" />
      </div>
    </div>
    <div className="cal-face" aria-hidden="true">
      <div className="cal-label">DVR time</div>
      <div data-reading=""><span>16:04:43</span></div>
      <div className="cal-rule" />
      <div className="cal-label">Actual time</div>
      <div data-reading=""><span>16:02:43</span></div>
    </div>
  </>
}

export default function Showcase() {
  const { root, active, motion, ready, go, still, setStill } = useTrack()
  const [selection, setSelection] = useState<Record<string, boolean>>({})
  const [expandedSlug, setExpandedSlug] = useState<string>()
  const expanded = !!expandedSlug
  const menu = useRef<HTMLDetailsElement>(null)
  const end = stops.length - 1
  const current = catalog[Math.min(Math.max(0, active - 1), catalog.length - 1)]
  const tour = active > 1 && active < end

  useEffect(() => {
    const dismiss = (event: Event) => {
      const details = menu.current
      if (details?.open && !details.contains(event.target as Node)) details.open = false
    }
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || expanded || event.target instanceof HTMLInputElement ||
          event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      const details = menu.current
      if (details?.open) {
        if (event.key === 'Escape') {
          details.open = false
          details.querySelector('summary')?.focus()
        }
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      go(Math.min(end, Math.max(0, active + (event.key === 'ArrowLeft' ? -1 : 1))))
    }
    document.addEventListener('click', dismiss)
    document.addEventListener('focusin', dismiss)
    window.addEventListener('keydown', navigate)
    return () => {
      document.removeEventListener('click', dismiss)
      document.removeEventListener('focusin', dismiss)
      window.removeEventListener('keydown', navigate)
    }
  }, [active, go, end, expanded])

  function jump(index: number) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      const details = menu.current
      if (details?.open) {
        details.open = false
        details.querySelector('summary')?.focus()
      }
      go(index)
    }
  }

  const anchor = (i: number) => motion ? {} : { id: stops[i], 'data-mark': '' }

  return <main ref={root} className="cal" data-moving={motion} data-ready={ready} data-expanded={expandedSlug} data-active={active} data-ended={active === end}>
    <header className="cal-header" inert={expanded}>
      <a className="cal-logo" href="#start" onClick={jump(0)} aria-label="DVREN home">
        <img src="/showcase/icon.webp" width={40} height={40} alt="" />DVREN
      </a>
      <details className="cal-menu" ref={menu}>
        <summary>Features <span aria-hidden="true" /></summary>
        <nav className="cal-directory" aria-label="Jump to a feature">
          <div className="cal-kicker">Feature index</div>
          {chapters.map((chapter, i) =>
            <a key={chapter.slug} href={'#' + chapter.slug} onClick={jump(i + 2)} aria-current={active === i + 2 ? 'step' : undefined}>
              <span>{number(i + 1)}</span> {chapter.label} <Arrow direction="right" />
            </a>)}
          <div className="cal-menu-links"><a href="/demo">Live demo <Arrow /></a><a href="/beta">Join the beta <Arrow /></a></div>
          {ready && <button type="button" className="cal-static" onClick={() => {
            if (menu.current) menu.current.open = false
            history.replaceState(null, '', '#' + stops[active])
            setStill(!still)
          }} aria-pressed={still}>Static view <span>{still ? 'On' : 'Off'}</span></button>}
        </nav>
      </details>
      <a href="/demo">Live demo</a>
      <a href="/beta">Join the beta <Arrow /></a>
    </header>

    <div className="cal-stage" data-stage="" role={expanded ? 'dialog' : undefined}
      aria-modal={expanded || undefined}
      aria-label={expanded ? 'Enlarged DVREN screen · ' + catalog.find(c => c.slug === expandedSlug)?.label : undefined}>
      <Instrument />
      <section className="cal-home" {...anchor(0)} inert={expanded || (motion && active !== 0)}>
        <div className="cal-lead">
          <div className="cal-kicker">DVR Extraction Notes <span>/</span> iOS</div>
          <h1>DVR Extractions<br />From Request<br />to Report</h1>
          <p>Document each camera, check the DVR clock and build your report on site.</p>
          <Actions />
        </div>
        <a className="cal-explore" href="#calibration" onClick={jump(1)}><Arrow direction="down" /> Explore the app</a>
      </section>

      {catalog.map((chapter, i) => {
        const step = i + 1
        const second = !!selection[chapter.slug]
        const content = second ? chapter.detail : chapter
        const visible = active === step || (active === 0 && i === 0) || (active === end && step === end - 1)
        return <section key={chapter.slug} className="cal-feature" data-selected={visible}
          data-preview={i === 0} {...anchor(step)}
          aria-labelledby={'title-' + chapter.slug} inert={motion ? active !== step : expanded && expandedSlug !== chapter.slug}>
          {!motion && i === 1 && <span id="features" className="cal-alias" />}
          <div className="cal-kicker" inert={expanded}>{i ? number(i) : 'Preview'} <span>/</span> {chapter.label}</div>
          <div className="cal-prose" inert={expanded}>
            <h2 id={'title-' + chapter.slug}>{chapter.title}</h2>
            <p key={Number(second)}><span>{content.copy}</span><span>{content.short}</span></p>
            {step === end - 1 && <a className="cal-policy" href="/privacy">Privacy policy <Arrow /></a>}
          </div>
          <div className="cal-rocker" inert={expanded} role="group" aria-label={chapter.label + ' views'}>
            {chapter.keys.map((text, n) =>
              <button type="button" key={text} aria-pressed={n === Number(second)}
                onClick={() => setSelection(s => ({ ...s, [chapter.slug]: n === 1 }))}>{text}</button>
            )}
          </div>
          {!motion && <Phone chapter={chapter} second={second} live={expanded ? expandedSlug === chapter.slug : active === step}
            expanded={expandedSlug === chapter.slug} onExpand={setExpandedSlug} />}
          {i === 0 && <a className="cal-explore" inert={expanded} href="#cases-locations" onClick={jump(2)}><Arrow direction="down" />Start feature tour</a>}
        </section>
      })}

      {motion && <Phone chapter={current} second={active > 0 && !!selection[current.slug]}
        live={active !== 0 && active !== end} expanded={expanded} onExpand={setExpandedSlug}
        slot={Math.max(0, active - 1)} />}

      <Narration slug={expandedSlug ?? stops[active]} expanded={expanded} />

      {motion && tour && <nav className="cal-ruler" inert={expanded} aria-label="Tour progress">
        <div className="cal-ticks">
          {chapters.map((chapter, i) => <a key={chapter.slug} href={'#' + chapter.slug} onClick={jump(i + 2)}
            aria-label={'Go to ' + chapter.label} aria-current={active === i + 2 ? 'step' : undefined}
            data-past={active > i + 2}><span>{chapter.label}</span></a>)}
        </div>
        <span aria-live="polite">{number(active - 1)} / {number(chapters.length)}<span className="cal-reader"> {current.label}</span></span>
        <div className="cal-skip">
          <a href={'#' + stops[active - 1]} onClick={jump(active - 1)} aria-label="Previous chapter"><Arrow direction="left" /></a>
          <a href={'#' + stops[active + 1]} onClick={jump(active + 1)} aria-label="Next chapter"><Arrow direction="right" /></a>
        </div>
      </nav>}

      <section className="cal-close" {...anchor(end)} inert={expanded || (motion && active !== end)}>
        <div className="cal-lead">
          <div className="cal-kicker">DVR Extraction Notes <span>/</span> iOS</div>
          <h2>Your next<br />extraction.</h2>
          <p>Try a case in the live demo or join the beta to use DVREN on your iPhone.</p>
          <Actions beta />
        </div>
        <a href="/demo" className="cal-power" aria-label="Launch live demo">
          <span className="cal-mark" aria-hidden="true"><i /><i /><i /></span>Live demo <Arrow />
        </a>
        <footer><span>FVA Development</span><a href="/privacy">Privacy</a><a href="/roadmap">Roadmap</a>
          <a href="#start" onClick={jump(0)}>Back to top <Arrow direction="up" /></a></footer>
      </section>
    </div>

    {motion && <div aria-hidden="true" className="cal-markers">{stops.map(stop => <div id={stop} key={stop} data-mark="">{stop === chapters[0].slug && <span id="features" className="cal-alias" />}</div>)}</div>}
  </main>
}
