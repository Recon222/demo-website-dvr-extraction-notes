// Probe phone, tablet and desktop sizes for copy drawn over the handset or off screen.
//   pnpm build && pnpm start   (in another shell), then:   node tools/preview/overlap.cjs
const { chromium } = require('playwright')
const base = process.env.SITE ?? 'http://localhost:3000'
const sizes = [[360, 740], [375, 667], [390, 844], [390, 700], [414, 896], [430, 932], [600, 960], [768, 1024], [820, 1180], [1024, 1366], [1024, 768], [1280, 720], [1440, 900]]
const hashes = ['start', 'group-report-export', 'group-setup-security', 'notes', 'media-library', 'channels', 'try-dvren']
;(async () => {
  const browser = await chromium.launch()
  let bad = 0
  for (const [w, h] of sizes) {
    const page = await browser.newPage({ viewport: { width: w, height: h } })
    for (const hash of hashes) {
      await page.goto(base + '/?nowebgl#' + hash); await page.reload(); await page.waitForTimeout(900)
      const hits = await page.evaluate(() => {
        const phone = document.querySelector('[data-phone]')
        const shown = phone && getComputedStyle(phone).visibility !== 'hidden' && +getComputedStyle(phone).opacity > 0.5
        const p = shown ? phone.getBoundingClientRect() : null
        const out = []
        const audio = document.querySelector('.cal-audio:not([hidden])')?.getBoundingClientRect()
        const open = document.querySelector('.w-open').getBoundingClientRect()
        if (audio && audio.width && audio.right > open.left + 1 && audio.left < open.right - 1) out.push('listen over channels')
        const stop = document.querySelector('.w-stop[data-near]:not([inert])')
        if (!stop) return ['no active stop']
        for (const el of stop.querySelectorAll('.cal-kicker, h1 .w-line > span, h2 .w-line > span, p, .cal-key, .w-lineup a, .w-tile, .w-pages button, footer a, .w-sheets a, .w-tally')) {
          const cs = getComputedStyle(el)
          if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) continue
          const range = document.createRange(); range.selectNodeContents(el)
          const r = el.matches('.w-line > span, p, .cal-kicker') ? range.getBoundingClientRect() : el.getBoundingClientRect()
          if (!r.width) continue
          if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1) out.push('off screen: ' + (el.textContent || '').trim().slice(0, 24))
          if (p && r.left < p.right - 2 && r.right > p.left + 2 && r.top < p.bottom - 2 && r.bottom > p.top + 2) out.push('under handset: ' + (el.textContent || '').trim().slice(0, 24))
        }
        const matrix = document.querySelector('.w-matrix[data-shown=true]')?.getBoundingClientRect()
        if (matrix && p && matrix.top < p.bottom) out.push('matrix under handset')
        return [...new Set(out)]
      })
      if (hits.length) { bad++; console.log(w + 'x' + h, '#' + hash, hits.join(' | ')) }
    }
    await page.close()
  }
  console.log(bad ? bad + ' states with faults' : 'no overlaps in ' + sizes.length * hashes.length + ' states')
  await browser.close()
})()
