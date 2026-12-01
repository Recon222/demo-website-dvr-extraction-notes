'use client'

/**
 * PROTOTYPE — the page half: hero, every feature and the beta call as one scroll, a
 * tactical rail down the left edge, and the fixed stage the 3D phone lives on.
 *
 * Two modes. `3d` is the full thing. `static` is what a visitor gets with reduced
 * motion on, or without WebGL: no canvas, no pinning, the existing CSS phone inline in
 * each feature. Force either with `?mode=3d` / `?mode=static`.
 */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

import { AppDemo } from '@/components/app-demo'
import { MarketingPhoneFrame } from '@/components/marketing/phone-frame'
import Logo from '@/components/ui/logo'
import { siteConfig } from '@/lib/site-config'

import { beatPosition, stage } from './stage'
import type { StoryData, StoryFeature } from './story'

const PhoneScene = dynamic(() => import('./phone-scene'), { ssr: false })

type Mode = 'pending' | '3d' | 'static'

/** Below this width the phone moves above the copy instead of beside it. */
const STACKED = 900

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2'))
  } catch {
    return false
  }
}

/** `**bold**` in catalog copy becomes <strong>. */
function rich(text: string) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))
}

interface Props {
  story: StoryData
  heroLines: readonly string[]
  heroSub: string
}

export function ScrollStory({ story, heroLines, heroSub }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const cut = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const deepLink = useRef(false)
  const [mode, setMode] = useState<Mode>('pending')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [diagram, setDiagram] = useState<StoryFeature['diagram']>()

  const { beats, features, clips, outroBeat } = story
  const activeBeat = beats[active]
  const activeFeature = activeBeat.feature >= 0 && activeBeat.feature < features.length ? features[activeBeat.feature] : undefined
  const usesStandIns = useMemo(() => clips.some((clip) => clip.standIn), [clips])

  /* Pick the mode once the browser can be asked. */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const decide = () => {
      const params = new URLSearchParams(window.location.search)
      const forced = params.get('mode')
      // `?test` lets tweens keep real time in a throttled (background) tab.
      if (params.has('test')) gsap.ticker.lagSmoothing(0)
      if (forced === 'static' || forced === '3d') setMode(forced)
      else setMode(query.matches || !hasWebGL() ? 'static' : '3d')
    }
    decide()
    query.addEventListener('change', decide)
    return () => query.removeEventListener('change', decide)
  }, [])

  /* Measure where each beat sits, and follow the scroll. */
  useEffect(() => {
    const el = root.current
    if (!el || mode === 'pending') return
    const blocks = Array.from(el.querySelectorAll<HTMLElement>('[data-beat]'))
    const last = blocks.length - 1

    const measure = () => {
      const stacked = window.innerWidth < STACKED
      stage.anchor = mode === '3d' && stacked ? 0.77 : 0.5
      stage.centers = blocks.map((block, i) => {
        if (i === 0) return window.innerHeight * stage.anchor
        const rect = block.getBoundingClientRect()
        // A block can ask to take focus at its own height in the viewport (the
        // closing copy sits high, above the phone lying beneath it).
        const own = Number(block.dataset.anchor)
        const shift = own ? (stage.anchor - own) * window.innerHeight : 0
        return rect.top + window.scrollY + rect.height / 2 + shift
      })
    }
    const follow = () => {
      const p = beatPosition(window.scrollY, window.innerHeight)
      setActive(Math.round(p))
      el.style.setProperty('--pt-progress', (p / last).toFixed(4))
      // The cover that fades copy out behind the stacked phone is only wanted
      // between the hero and the closing section.
      el.style.setProperty('--pt-cover', Math.min(1, Math.max(0, Math.min(p, last - p) * 1.6 - 0.3)).toFixed(3))
    }
    const refresh = () => {
      measure()
      follow()
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      stage.pointerX = (event.clientX / window.innerWidth) * 2 - 1
      stage.pointerY = (event.clientY / window.innerHeight) * 2 - 1
    }

    // Deep link: land on the feature named in the hash, and again once fonts have
    // settled the layout. Until then the address bar is left alone.
    const slug = window.location.hash.slice(1)
    const linked = slug ? features.find((f) => f.slug === slug) : undefined
    const land = () => {
      measure()
      if (linked && deepLink.current) {
        window.scrollTo({ top: stage.centers[linked.beat] - window.innerHeight * stage.anchor, behavior: 'instant' })
      }
      follow()
    }
    deepLink.current = Boolean(linked)
    land()

    const observer = new ResizeObserver(refresh)
    observer.observe(el)
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    const fonts = document.fonts?.ready ?? Promise.resolve()
    fonts.then(() => {
      land()
      deepLink.current = false
    })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', follow)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [mode, features])

  /* Keep the address bar pointing at the feature in focus, so it can be shared. */
  const activeSlug = activeFeature?.slug
  useEffect(() => {
    if (mode === 'pending' || deepLink.current) return
    const url = activeSlug ? `#${activeSlug}` : window.location.pathname + window.location.search
    window.history.replaceState(null, '', url)
  }, [activeSlug, mode])

  useEffect(() => {
    stage.paused = paused
  }, [paused])

  useEffect(() => {
    if (diagram) dialog.current?.showModal()
  }, [diagram])

  /* Copy reveals. Text is real HTML throughout; this only moves it into place. */
  useGSAP(
    () => {
      if (mode !== '3d') return
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText)

      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.pt-header', { autoAlpha: 0, duration: 0.8 }, 0.1)
        .from('.pt-hero .pt-line', { yPercent: 108, duration: 1.05, stagger: 0.1 }, 0.2)
        .from('.pt-hero [data-rise]', { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.09 }, 0.65)
        .from('.pt-rail, .pt-tools', { autoAlpha: 0, duration: 0.9 }, 1.1)

      gsap.utils.toArray<HTMLElement>('.pt-block').forEach((block) => {
        const title = block.querySelector<HTMLElement>('.pt-title')
        const split = title ? SplitText.create(title, { type: 'lines', mask: 'lines' }) : null
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: block, start: 'top 80%', once: true },
          onComplete: () => split?.revert(),
        })
        timeline.from(block.querySelectorAll('.pt-kicker'), { autoAlpha: 0, x: -14, duration: 0.5 })
        if (split) timeline.from(split.lines, { yPercent: 108, duration: 0.85, stagger: 0.08 }, 0.05)
        timeline.from(block.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.06 }, 0.28)
      })
    },
    { scope: root, dependencies: [mode] },
  )

  /* Rail jumps: glide to a neighbour, cut to anything further away. */
  const jumpTo = useCallback(
    (beat: number) => {
      const y = Math.max(0, stage.centers[beat] - window.innerHeight * stage.anchor)
      const distance = Math.abs(beats[beat].feature - beats[Math.round(stage.p)].feature)
      if (mode !== '3d') {
        window.scrollTo({ top: y, behavior: 'instant' })
      } else if (distance <= 1) {
        gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 0.95, ease: 'power2.inOut' })
      } else {
        gsap
          .timeline()
          .to(cut.current, { autoAlpha: 1, duration: 0.09, ease: 'none' })
          .call(() => window.scrollTo({ top: y, behavior: 'instant' }))
          .to(cut.current, { autoAlpha: 0, duration: 0.32, ease: 'power1.out' }, '+=0.08')
      }
    },
    [beats, mode],
  )

  const onRail = (event: React.MouseEvent, beat: number) => {
    event.preventDefault()
    jumpTo(beat)
  }

  const blockClass = (beat: number, extra = '') => `pt-block ${extra} ${beat === active ? 'is-active' : ''}`

  return (
    <div ref={root} className="pt" data-mode={mode}>
      <noscript>
        <style>{`.pt[data-mode="pending"] .pt-hero-copy{visibility:visible}`}</style>
      </noscript>

      <div className="pt-bg" aria-hidden="true" />

      <header className="pt-header">
        <div className="pt-brand">
          <Logo size={28} />
          <span>{siteConfig.name}</span>
        </div>
        <p className="pt-readout" aria-hidden="true">
          {activeFeature ? (
            <>
              <b>{activeFeature.number}</b> / {String(features.length).padStart(2, '0')} · {activeFeature.navLabel}
            </>
          ) : null}
        </p>
        <nav className="pt-nav" aria-label="Site">
          <Link href="/demo">Live demo</Link>
          <Link href="/roadmap">Roadmap</Link>
          <Link href={siteConfig.cta.href} className="pt-btn pt-btn--gold pt-btn--sm">
            {siteConfig.cta.label}
          </Link>
        </nav>
      </header>

      <nav className="pt-rail" aria-label="Features">
        <span className="pt-rail-track" aria-hidden="true" />
        <ol>
          <li>
            <a href="#top" onClick={(e) => onRail(e, 0)} className={active === 0 ? 'is-active' : ''}>
              <i aria-hidden="true" />
              <b>00</b>
              <span>Start</span>
            </a>
          </li>
          {features.map((feature, index) => (
            <li key={feature.slug}>
              <a
                href={`#${feature.slug}`}
                onClick={(e) => onRail(e, feature.beat)}
                className={activeBeat.feature === index ? 'is-active' : ''}
                aria-current={activeBeat.feature === index ? 'location' : undefined}
              >
                <i aria-hidden="true" />
                <b>{feature.number}</b>
                <span>{feature.navLabel}</span>
              </a>
              {feature.rows.map((row) => (
                <em key={row.beat} aria-hidden="true" className={row.beat === active ? 'is-active' : ''} />
              ))}
            </li>
          ))}
          <li>
            <a href="#beta" onClick={(e) => onRail(e, outroBeat)} className={active === outroBeat ? 'is-active' : ''}>
              <i aria-hidden="true" />
              <b>→</b>
              <span>Join the beta</span>
            </a>
          </li>
        </ol>
      </nav>

      {mode === '3d' ? (
        <>
          <div className="pt-cover" aria-hidden="true" />
          <div
            className="pt-stage"
            role="img"
            aria-label={`Phone showing a screen recording of the app: ${activeFeature ? activeFeature.navLabel : 'product walkthrough'}`}
          >
            <PhoneScene clips={clips} beats={beats} />
          </div>
        </>
      ) : null}

      <main className="pt-main">
        <section id="top" className="pt-hero" data-beat="0">
          <div className="pt-hero-copy">
            <h1>
              {heroLines.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && ' '}
                  <span className="pt-mask">
                    <span className="pt-line">{line}</span>
                  </span>
                </Fragment>
              ))}
            </h1>
            <p className="pt-lede" data-rise>
              {heroSub}
            </p>
            <div className="pt-actions" data-rise>
              <Link href={siteConfig.cta.href} className="pt-btn pt-btn--gold">
                Join the TestFlight beta <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link href="/demo" className="pt-btn pt-btn--ghost">
                Drive the live demo
              </Link>
            </div>
            <a href={`#${features[0].slug}`} onClick={(e) => onRail(e, features[0].beat)} className="pt-cue" data-rise>
              <i aria-hidden="true" />
              Scroll · {features.length} features
            </a>
          </div>
          {mode === 'static' ? (
            <div className="pt-inline-phone">
              <MarketingPhoneFrame scale={0.68} label="LIVE PHONE CAPTURE">
                <AppDemo
                  src={clips[beats[0].clip].src}
                  poster={clips[beats[0].clip].poster}
                  label="Product walkthrough"
                  className="absolute inset-0 h-full w-full rounded-none object-cover"
                />
              </MarketingPhoneFrame>
            </div>
          ) : null}
        </section>

        {features.map((feature) => (
          <section key={feature.slug} className="pt-feature" aria-labelledby={`${feature.slug}-title`}>
            <div className="pt-copy">
              <div id={feature.slug} data-beat={feature.beat} className={blockClass(feature.beat, 'pt-block--head')}>
                <p className="pt-kicker pt-kicker--feature">
                  <b>{feature.number}</b>
                  <i aria-hidden="true" />
                  {feature.navLabel}
                </p>
                <h2 id={`${feature.slug}-title`} className="pt-title">
                  {feature.title}
                </h2>
                <p className="pt-pain" data-rise>
                  {feature.painLine}
                </p>
              </div>

              {feature.rows.map((row) => (
                <div key={row.beat} id={beats[row.beat].id} data-beat={row.beat} className={blockClass(row.beat)}>
                  {row.kicker ? <p className="pt-kicker">{row.kicker}</p> : null}
                  <h3 className="pt-title pt-title--row">{row.heading}</h3>
                  <p className="pt-body" data-rise>
                    {row.body}
                  </p>
                  {row.chips.length ? (
                    <ul className="pt-chips" data-rise>
                      {row.chips.map((chip) => (
                        <li key={chip}>{chip}</li>
                      ))}
                    </ul>
                  ) : null}
                  {row.recLabel && mode === '3d' ? (
                    <p className="pt-rec" data-rise>
                      <i aria-hidden="true" />
                      {row.recLabel}
                    </p>
                  ) : null}
                </div>
              ))}

              {feature.tip || feature.diagram ? (
                <div className="pt-extras">
                  {feature.tip ? (
                    <p className={`pt-tip pt-tip--${feature.tip.variant}`}>{rich(feature.tip.body)}</p>
                  ) : null}
                  {feature.diagram ? (
                    <button type="button" className="pt-diagram" onClick={() => setDiagram(feature.diagram)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- prototype thumbnail */}
                      <img src={feature.diagram.src} alt="" loading="lazy" />
                      <span>
                        <b>Diagram</b>
                        {feature.diagram.heading ?? feature.diagram.caption}
                        <em>Enlarge +</em>
                      </span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>

            {mode === 'static' ? (
              <div className="pt-inline-phone">
                <MarketingPhoneFrame scale={0.62} label={`CH ${feature.number} — ${feature.navLabel.toUpperCase()}`}>
                  <AppDemo
                    src={clips[beats[feature.beat].clip].src}
                    poster={clips[beats[feature.beat].clip].poster}
                    label={`${feature.navLabel} screen recording`}
                    className="absolute inset-0 h-full w-full rounded-none object-cover"
                  />
                </MarketingPhoneFrame>
              </div>
            ) : null}
          </section>
        ))}

        <section id="beta" className="pt-outro">
          <div data-beat={outroBeat} data-anchor="0.36" className={blockClass(outroBeat, 'pt-block--outro')}>
            <p className="pt-kicker pt-kicker--feature">
              <b>→</b>
              <i aria-hidden="true" />
              Your next scene
            </p>
            <h2 className="pt-title">Be first to run it in the field</h2>
            <p className="pt-pain" data-rise>
              iOS beta via TestFlight. Leave your email and you&apos;ll get the invite the moment a build clears
              review. No case data ever touches our servers; we only ever hold your address.
            </p>
            <div className="pt-actions" data-rise>
              <Link href={siteConfig.cta.href} className="pt-btn pt-btn--gold">
                Join the TestFlight beta <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link href="/demo" className="pt-btn pt-btn--ghost">
                Drive the live demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <div className="pt-tools">
        {mode === '3d' ? (
          <button type="button" className="pt-tool" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>
            <i aria-hidden="true" className={paused ? 'is-paused' : ''} />
            {paused ? 'Play recordings' : 'Pause recordings'}
          </button>
        ) : null}
        <p className="pt-proto">
          Prototype{usesStandIns ? ' · stand-in footage' : ''} ·{' '}
          <a href={mode === 'static' ? '?mode=3d' : '?mode=static'}>{mode === 'static' ? 'view 3D' : 'view static fallback'}</a>
        </p>
      </div>

      <div ref={cut} className="pt-cut" aria-hidden="true" />

      <dialog
        ref={dialog}
        className="pt-lightbox"
        onClose={() => setDiagram(undefined)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        {diagram ? (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- prototype lightbox */}
            <img src={diagram.src} alt={diagram.caption} />
            <figcaption>
              {diagram.caption}
              <button type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </div>
  )
}
