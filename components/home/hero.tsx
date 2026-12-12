import { Fragment } from 'react'
import Link from 'next/link'

import { AppDemo } from '@/components/app-demo'
import { MarketingPhoneFrame } from '@/components/marketing/phone-frame'
import { siteConfig } from '@/lib/site-config'

// The H1 is siteConfig.taglineLines, stacked; siteConfig.tagline is the same copy
// joined for metadata (one source for hero + metadata; resolves doc 07 Q6).
// SUB + BULLETS are the owner's draft, in progress — dropped in verbatim to see the
// space it occupies. Not transcribed from the design canvas; that copy is superseded.
const SUB =
  'Organized, efficient, accurate, secure and private creation and management of CCTV extraction documentation and supporting media, from initial request to court-ready disclosure.'

const BULLETS = [
  'Unlimited cases and locations, transaction-safe',
  'Import requests, emails and transcriptions. On-device SLM parses and creates the location. No network call.',
  'Incident, locations and cameras geocoded and mapped',
  'OCR time offset calculation with NTP sync',
  'Notes assemble as you work. Every bullet editable.',
  'Capture images, video and audio per location',
  'Export a case, a location, or one report, disclosure ready',
  'AES-256 encrypted on-device and on export',
] as const

/**
 * Case-File split hero: H1, sub + bullets, CTA row ⟷ bracketed phone.
 *
 * The credential eyebrow chip (BUILT ON EXPERIENCE — 15 YEARS · 1,500+ EXTRACTIONS)
 * that used to open this column was removed (owner decision); the H1 now leads.
 *
 * The reserved narrative slot that used to close this column is gone: it was holding
 * the footprint of the removed credential strip for exactly this copy, and the copy
 * now sits above the CTA row where it belongs — a visitor should know what the product
 * is before being asked to act on it.
 */
export function Hero() {
  return (
    // pt trimmed 84 → 48: every pixel here pushes the phone below the fold.
    //
    // The copy column is `lg:flex-1`, NOT a fixed max-width — same as the feature-page
    // header (components/feature-page.tsx). It used to be `max-w-[640px]` inside a
    // `justify-between` row, which capped the column and then turned every surplus
    // pixel into a dead gap between the copy and the phone on a wide window. Growing
    // the column instead lets the H1 reflow onto fewer lines as the viewport widens,
    // which also shortens this column on big screens — welcome, since the phone has to
    // clear the fold. The sub-paragraph keeps its own 560px cap: body copy wants a
    // 65-75 character measure no matter how wide the window is.
    <section className="flex flex-col items-start gap-14 px-10 pb-[72px] pt-12 lg:flex-row lg:gap-16 lg:px-20">
      <div className="w-full lg:flex-1">
        {/* One size, 56px (text-5xl). The lg:62px step was dropped to pull the bullets'
            last line above the fold — at two lines it was costing ~12px for no gain the
            eye registers.

            Two lines BY DESIGN: each tagline line is its own block span, so the break
            is fixed instead of falling wherever the column width puts it. The space
            text node BETWEEN the spans keeps the accessible name "DVR Extractions From
            Request to Report" rather than running the lines together; a space inside a
            span is trimmed out of the name. */}
        <h1 className="mb-[22px] font-nacelle text-5xl font-semibold leading-[1.02] tracking-[-1.5px] text-heading">
          {siteConfig.taglineLines.map((line, index) => (
            <Fragment key={line}>
              {index > 0 && ' '}
              <span className="block">{line}</span>
            </Fragment>
          ))}
        </h1>
        {/* 840px, not the H1's full width. The headline is 62px, so its long line is
            still only ~40 characters; this copy at 17.5px runs ~96 there, which is past a
            comfortable measure for sustained reading but fine for a two-line hero intro.
            Matching the H1 exactly would put ~145 characters on a line.

            Sized to the copy: at 720px the last word orphaned onto a third line, because
            line two needed to hold 93 characters and only fit ~82. Re-check this if the
            sub-copy changes length — the number is tuned to this sentence. */}
        <p className="mb-6 max-w-[840px] text-[17.5px] leading-[1.65] text-body">{SUB}</p>

        {/* CSS multi-column, not a 2-col grid: columns read DOWN then across, and — the
            reason a `grid-rows-4` version was reverted — multi-column rows are NOT coupled
            across columns, so every gap is a flat 14px. In the grid, a two-line bullet on
            one side stretched the row and opened a ~40px hole beside it. The forced break
            after item 4 is what a plain `columns-2` can't do on its own: it balances by
            height, which put the split at 3/5. Only at 2xl — below ~1536px the copy column
            is too narrow to split without pushing every bullet to four or five lines,
            which costs more height than the split saves. */}
        <ul className="mb-[34px] max-w-[720px] 2xl:max-w-none 2xl:columns-2 2xl:gap-x-14">
          {BULLETS.map((bullet, i) => (
            <li
              key={bullet}
              className={`mb-[14px] flex break-inside-avoid gap-3 text-[15.5px] leading-[1.65] text-body-2 last:mb-0 ${
                i === 3 ? '2xl:break-after-column' : ''
              }`}
            >
              <span
                aria-hidden="true"
                className="mt-[9px] h-[5px] w-[5px] flex-none rounded-full bg-cyan"
              />
              {bullet}
            </li>
          ))}
        </ul>

        {/* CTA row */}
        <div className="mb-10 flex items-center gap-[14px]">
          <Link
            href={siteConfig.cta.href}
            className="inline-flex items-center gap-[9px] rounded-[11px] bg-[linear-gradient(180deg,#ffe06a,#f5c62e)] px-6 py-[14px] text-[15px] font-bold text-[#241d00] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_14px_34px_-12px_rgba(255,217,61,0.55)] transition-colors hover:bg-[linear-gradient(180deg,#ffe786,#ffd93d)]"
          >
            Join the TestFlight beta
            <span aria-hidden="true" className="font-jbmono font-bold">
              -&gt;
            </span>
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-[9px] rounded-[11px] border border-input bg-[rgba(12,23,39,0.6)] px-[22px] py-[14px] text-[15px] font-semibold text-carolina transition-colors hover:border-cyan hover:text-[#cfeeea]"
          >
            Drive the live demo
          </Link>
        </div>

      </div>

      {/* hero phone — the walkthrough loop (media file is local-pending the
          pre-launch media strategy: committed assets vs LFS vs blob storage) */}
      <MarketingPhoneFrame scale={0.68} label="LIVE PHONE CAPTURE">
        <AppDemo
          src="demos/home/walkthrough.mp4"
          poster="demos/home/walkthrough.webp"
          label="Product walkthrough"
          className="absolute inset-0 h-full w-full rounded-none object-cover"
        />
      </MarketingPhoneFrame>
    </section>
  )
}
