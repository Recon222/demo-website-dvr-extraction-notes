// The scripted job, recorded from the site's /demo. One continuous session: every segment picks
// up where the one before it left the app. A segment sets up off camera, calls take() when its
// opening frame is on screen, and drops marks the edit list (clips.mjs) cuts on.
import { JOB, PLACES } from './fixtures/job.mjs'
import { LIVE_MAP } from './mapbox-token.mjs'

const button = (phone, name, exact = true) => phone.getByRole('button', { name, exact })

export const segments = [
  {
    name: 'lock',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(1100)
      rig.mark('tap')
      await rig.tap(button(phone, 'Run the simulated biometric scan'), { after: 200, offset: { y: -60 } })
      await rig.until(button(phone, 'New case'))
      await rig.hold(1300)
      rig.mark('unlocked')
    },
  },
  {
    name: 'cases',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(500)
      await rig.tap(button(phone, 'New case'), { after: 700 })
      rig.mark('form')
      await rig.tap(phone.getByPlaceholder('OCC2025-001'), { after: 150 })
      await rig.type(JOB.caseNumber, { after: 250 })
      await rig.tap(phone.getByPlaceholder('Friendly name'), { after: 150 })
      await rig.type(JOB.caseName, { cps: 26, after: 250 })
      await rig.tap(phone.getByPlaceholder('Investigation unit'), { after: 150 })
      await rig.type(JOB.unit, { cps: 26, after: 350 })
      rig.mark('typed')
      const sheet = phone.getByPlaceholder('OCC2025-001')
      await rig.scroll(sheet, 2000, { ms: 1000, after: 250 })
      await rig.tap(button(phone, 'Create Case'), { after: 600 })
      await rig.tap(button(phone, 'Create Case').last(), { after: 300 })
      await rig.until(button(phone, 'Add Location'))
      await rig.hold(1600)
      rig.mark('created')
    },
  },
  {
    name: 'import',
    async run({ rig, page, phone, take, files }) {
      await take()
      await rig.hold(400)
      await rig.tap(button(phone, 'Import'), { after: 900 })
      rig.mark('picker')
      const chooser = page.waitForEvent('filechooser')
      await rig.tap(button(phone, /Pick File/, false), { after: 0 })
      await (await chooser).setFiles(files.requestPdf)
      await rig.until(phone.getByTestId('terminal-review-cta'))
      await rig.hold(1500)
      rig.mark('read')
      await rig.tap(phone.getByTestId('terminal-review-cta'), { after: 1500 })
      rig.mark('review')
      const result = phone.getByText('Import complete')
      await rig.scroll(result, 2000, { ms: 2200, after: 1300 })
      rig.mark('reviewed')
      await rig.tap(button(phone, 'Done'), { after: 300 })
      await rig.until(button(phone, 'Add Location'))
      await rig.hold(1400)
      rig.mark('filed')
    },
  },
  {
    // A second site, added on foot: GPS fills in the address.
    name: 'gps',
    async run({ rig, page, phone, take }) {
      const here = PLACES[1]
      await page.context().setGeolocation({ latitude: here.lat, longitude: here.lng, accuracy: 5 })
      await take()
      await rig.hold(400)
      await rig.tap(button(phone, 'Add Location'), { after: 800 })
      rig.mark('form')
      await rig.tap(phone.getByPlaceholder(/Main Store/), { after: 150 })
      await rig.type(here.business, { cps: 26, after: 350 })
      await rig.tap(button(phone, 'Use Current Location'), { after: 200 })
      await rig.until(phone.getByTestId('coordinate-display'))
      await rig.hold(1700)
      rig.mark('fixed')
      await rig.tap(phone.getByPlaceholder('Contact person name'), { after: 150 })
      await rig.type('Dana Whitlock', { cps: 26, after: 250 })
      await rig.tap(phone.getByPlaceholder('(555) 123-4567'), { after: 150 })
      await rig.type('289-555-0168', { cps: 26, after: 1500 })
      rig.mark('contact')
      await rig.tap(button(phone, 'Create Location'), { after: 400 })
      rig.mark('created')
    },
  },
  {
    // Open the imported site and walk the wizard's drawer to the time offset step.
    name: 'wizard',
    async run({ rig, phone, take }) {
      // Creating a location may open its wizard; go back to the case list for a clean start.
      if (await button(phone, 'Menu').count()) {
        await button(phone, 'Menu').click()
        await rig.settle(700)
        await button(phone, 'Back to Cases').click()
        await rig.settle(1000)
      }
      await rig.untilOffCamera(button(phone, 'Add Location'))
      await rig.settle(400)
      await take()
      await rig.hold(900)
      rig.mark('list')
      await rig.tap(phone.getByRole('button', { name: /^Corner Lantern Market.*Wharf/ }), { after: 300 })
      await rig.until(button(phone, 'Menu'))
      await rig.hold(1300)
      rig.mark('opened')
      await rig.tap(button(phone, 'Menu'), { after: 1300 })
      rig.mark('drawer')
      await rig.tap(phone.getByRole('button', { name: /^Time Offset/ }), { after: 300 })
      await rig.until(button(phone, 'Capture from DVR'))
      await rig.hold(700)
    },
  },
  {
    name: 'time',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(900)
      await rig.tap(button(phone, 'Capture from DVR'), { after: 700 })
      // The screen asks for the camera each time it opens, as the app does on first use.
      await rig.tap(button(phone, 'Grant Camera Permission'), { after: 200 })
      await rig.until(button(phone, 'Capture'))
      await rig.hold(1500)
      rig.mark('aimed')
      await rig.tap(button(phone, 'Capture'), { after: 200 })
      await rig.until(button(phone, 'Use this & calculate'), { max: 20000 })
      console.log('[ocr]', (await phone.getByText(/confidence -/).first().textContent().catch(() => 'no confidence line')))
      await rig.hold(1800)
      rig.mark('read')
      await rig.tap(button(phone, 'Use this & calculate'), { after: 300 })
      await rig.until(button(phone, 'Calculate'))
      await rig.hold(600)
      const screen = button(phone, 'Calculate')
      await rig.scroll(screen, 430, { ms: 1100, after: 2200 })
      rig.mark('offset')
    },
  },
  {
    name: 'media',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(500)
      await rig.tap(button(phone, 'Menu'), { after: 900 })
      if (!(await button(phone, 'Open camera to capture media').count())) await rig.tap(button(phone, 'Media section'), { after: 500 })
      rig.mark('drawer')
      await rig.scroll(button(phone, 'Back to Cases'), 220, { ms: 600, after: 200 })
      rig.mark('camera')
      await rig.tap(button(phone, 'Open camera to capture media'), { after: 700 })
      if (await button(phone, 'Grant').count()) await rig.tap(button(phone, 'Grant'), { after: 200 })
      await rig.until(button(phone, 'Take photo'))
      await rig.hold(1100)
      rig.mark('viewfinder')
      await rig.tap(button(phone, 'Take photo'), { after: 200 })
      await rig.until(button(phone, 'Save image'))
      await rig.hold(900)
      await rig.tap(phone.getByPlaceholder(/Add a description/), { after: 150 })
      await rig.type('Recorder clock, CAM 03.', { cps: 26, after: 500 })
      rig.mark('described')
      await rig.tap(button(phone, 'Save image'), { after: 300 })
      await rig.until(button(phone, 'Menu'))
      await rig.hold(500)
      await rig.tap(button(phone, 'Menu'), { after: 800 })
      if (!(await button(phone, 'Open media library').count())) await rig.tap(button(phone, 'Media section'), { after: 400 })
      await rig.scroll(button(phone, 'Back to Cases'), 220, { ms: 600, after: 200 })
      await rig.tap(button(phone, 'Open media library'), { after: 300 })
      await rig.until(phone.getByTestId('media-library-close-button'))
      await rig.hold(1700)
      rig.mark('library')
    },
  },
  {
    name: 'notes',
    async run({ rig, phone, take }) {
      await phone.getByTestId('media-library-close-button').click()
      await rig.untilOffCamera(button(phone, 'Menu'))
      await rig.settle(600)
      await take()
      await rig.hold(500)
      await rig.tap(button(phone, 'Menu'), { after: 1200 })
      rig.mark('drawer')
      await rig.tap(phone.getByRole('button', { name: /^Notes(,|$)/ }), { after: 300 })
      await rig.until(button(phone, 'Next: Completion'))
      await rig.hold(2000)
      rig.mark('generated')
      await rig.tap(button(phone, '+ add note').first(), { after: 300 })
      await rig.type('Owner unlocked the back office.', { cps: 26, after: 2000 })
      rig.mark('added')
    },
  },
  {
    name: 'report',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(400)
      await rig.tap(button(phone, 'Next: Completion'), { after: 300 })
      await rig.until(button(phone, 'Preview / Export PDF'))
      await rig.hold(1100)
      rig.mark('summary')
      const screen = button(phone, 'Preview / Export PDF')
      await rig.scroll(screen, 400, { ms: 800, after: 200 })
      await rig.tap(button(phone, 'Set date').first(), { after: 900 })
      await rig.tap(button(phone, 'Done'), { after: 600 })
      await rig.tap(phone.getByPlaceholder('Analyst name'), { after: 150 })
      await rig.type('Cst. Jonah Reyes', { cps: 26, after: 500 })
      rig.mark('signed')
      await rig.tap(button(phone, 'Preview / Export PDF'), { after: 300 })
      await rig.until(button(phone, 'Save as PDF'))
      await rig.hold(1400)
      rig.mark('pdf')
      const pdf = phone.frameLocator('iframe').locator('body')
      await rig.scroll(pdf, 900, { ms: 2400, after: 1500 })
      rig.mark('read')
    },
  },
  {
    name: 'map',
    async run({ rig, page, phone, take }) {
      await button(phone, 'Close').click()
      await rig.settle(700)
      await button(phone, 'Complete & Save').click()
      await rig.settle(1500)
      // Off camera: a third site, so the map has something to show.
      if (await button(phone, 'Menu').count()) { await button(phone, 'Menu').click(); await rig.settle(700); await button(phone, 'Back to Cases').click(); await rig.settle(1000) }
      await rig.untilOffCamera(button(phone, 'Add Location'))
      const third = PLACES[2]
      await page.context().setGeolocation({ latitude: third.lat, longitude: third.lng, accuracy: 5 })
      await button(phone, 'Add Location').click()
      await rig.settle(800)
      await phone.getByPlaceholder(/Main Store/).fill(third.business)
      await button(phone, 'Use Current Location').click()
      await rig.untilOffCamera(phone.getByTestId('coordinate-display'))
      await rig.settle(800)
      await button(phone, 'Create Location').click()
      await rig.settle(1500)
      if (await button(phone, 'Menu').count()) { await button(phone, 'Menu').click(); await rig.settle(700); await button(phone, 'Back to Cases').click(); await rig.settle(1000) }
      await rig.untilOffCamera(button(phone, 'Add Location'))
      await rig.settle(500)
      await take()
      await rig.hold(900)
      rig.mark('list')
      await rig.tap(button(phone, 'Map'), { after: 900 })
      await rig.tap(phone.getByTestId('case-row-c1'), { after: 300 })
      await rig.until(phone.getByTestId('location-row').first())
      // On live tiles, let the imagery finish loading before the hold, so no frame shows it half drawn.
      if (LIVE_MAP) await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {})
      await rig.hold(2600)
      const pins = await phone.locator('[data-marker-id]').evaluateAll(nodes => nodes.map(node => `${node.dataset.markerId}:${node.dataset.markerKind}@${Math.round(node.getBoundingClientRect().x)},${Math.round(node.getBoundingClientRect().y)}`))
      console.log('[map] pins on screen:', pins.join(' '), '| stored:', await page.evaluate(() => (sessionStorage.getItem('dvr-demo-state-v7') || '').match(/"gps":\{[^}]*\}/g)?.join(' ')))
      rig.mark('pins')
      await rig.tap(phone.locator('[data-marker-kind="location"]').first(), { after: 300 })
      await rig.until(phone.getByTestId('detail-back-button'))
      await rig.hold(2800)
      rig.mark('detail')
    },
  },
  {
    name: 'settings',
    async run({ rig, phone, take }) {
      await phone.getByTestId('detail-back-button').click()
      await rig.settle(800)
      await button(phone, 'Cases').click()
      await rig.untilOffCamera(button(phone, 'Add Location'))
      await rig.settle(600)
      await take()
      await rig.hold(600)
      await rig.tap(phone.getByTestId('header-settings-button'), { after: 1500 })
      rig.mark('menu')
      await rig.tap(phone.getByTestId('settings-row-form-customization'), { after: 1300 })
      rig.mark('fields')
      await rig.tap(phone.getByTestId('fc-profile-limited'), { after: 1100 })
      await rig.scroll(phone.getByTestId('settings-detail-body'), 330, { ms: 1100, after: 500 })
      await rig.tap(phone.getByTestId('fc-screen-toggle-cameras'), { after: 800 })
      await rig.tap(phone.getByTestId('fc-screen-toggle-cameras'), { after: 900 })
      rig.mark('tailored')
    },
  },
  {
    // Export encryption, then app lock: the two security pages, visited in one pass.
    name: 'protect',
    async run({ rig, phone, take }) {
      await phone.getByTestId('fc-profile-forensic').click()
      await rig.settle(500)
      if (await button(phone, 'Apply').count()) { await button(phone, 'Apply').click(); await rig.settle(600) }
      await phone.getByTestId('settings-back-button').click()
      await rig.settle(800)
      await take()
      await rig.hold(900)
      rig.mark('menu')
      await rig.tap(phone.getByTestId('settings-row-export-security'), { after: 1300 })
      await rig.tap(phone.getByRole('switch', { name: /Encrypt ZIP exports/ }), { after: 1600 })
      rig.mark('encrypted')
      await rig.tap(phone.getByTestId('settings-back-button'), { after: 900 })
      rig.mark('back')
      await rig.tap(phone.getByTestId('settings-row-security'), { after: 1400 })
      rig.mark('page')
      await rig.tap(phone.getByRole('switch', { name: 'Enable app lock' }), { after: 700 })
      await rig.tap(phone.getByRole('switch', { name: 'Enable export protection' }), { after: 1600 })
      rig.mark('locked')
      await rig.tap(phone.getByTestId('settings-back-button'), { after: 800 })
      await rig.tap(phone.getByTestId('settings-close-button'), { after: 1200 })
      rig.mark('closed')
    },
  },
  {
    name: 'export',
    async run({ rig, phone, take }) {
      await take()
      await rig.hold(500)
      await rig.tap(button(phone, 'Export'), { after: 1100 })
      rig.mark('tab')
      await rig.tap(button(phone, `Case ${JOB.caseNumber}`), { after: 900 })
      await rig.tap(phone.getByText(JOB.site.business, { exact: true }).first(), { after: 1300 })
      rig.mark('selected')
      await rig.tap(phone.getByRole('button', { name: /^Export / }).last(), { after: 250 })
      rig.mark('pressed')
      await rig.until(phone.getByText(/Creating ZIP/))
      await rig.hold(600)
      rig.mark('zipping')
    },
  },
  {
    // Back to the case list, which is where the walkthrough ends and loops from.
    name: 'home',
    async run({ rig, phone, take }) {
      await rig.untilOffCamera(button(phone, 'OK'))
      await button(phone, 'OK').click()
      await rig.settle(700)
      await button(phone, 'Clear').click().catch(() => {})
      await rig.settle(400)
      await take()
      await rig.hold(500)
      await rig.tap(button(phone, 'Cases'), { after: 300 })
      await rig.until(button(phone, 'Add Location'))
      await rig.hold(2500)
      rig.mark('home')
    },
  },
]
