// The scripted job, recorded from the React Native app's web export. Same fictional job and the
// same conventions as scripts/showcase/capture/demo-job.mjs: one continuous session, a segment
// calls take() when its opening frame is on screen, and marks name the cut points.
import { JOB, PLACES } from '../../scripts/showcase/capture/fixtures/job.mjs'

/** Where the phone's GPS says it is when the session starts. Segments move it as the job moves. */
export const START_GEOLOCATION = { latitude: PLACES[1].lat, longitude: PLACES[1].lng, accuracy: 5 }

/**
 * The recorder's clock as the camera shows it. This script reaches the clock capture about
 * 72 s after the wall clock in fixtures/job.mjs starts, so this reads just under two minutes fast.
 */
export const DVR_CLOCK = '2026-03-26 14:39:02'

/** The drawer navigator keeps earlier screens mounted but hidden, so always take the visible one. */
const seen = locator => locator.filter({ visible: true }).last()

/** True when the element has real size on screen (a collapsed accordion row still counts as "visible"). */
const shown = async locator => {
  if (!(await locator.count())) return false
  const box = await locator.boundingBox().catch(() => null)
  return Boolean(box && box.height > 20 && box.y < 874)
}

export const segments = [
  {
    name: 'cases',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await page.locator('a', { hasText: 'Cases' }).first().click()
      await rig.settle(900)
      await take()
      await rig.hold(900)
      await rig.tap(id('cases-header-new-case-button'), { after: 900 })
      rig.mark('form')
      await rig.tap(id('case-number-input'), { after: 150 })
      await rig.type(JOB.caseNumber, { after: 250 })
      await rig.tap(id('display-name-input'), { after: 150 })
      await rig.type(JOB.caseName, { cps: 26, after: 250 })
      await rig.tap(id('unit-input'), { after: 150 })
      await rig.type(JOB.unit, { cps: 26, after: 350 })
      rig.mark('typed')
      await rig.scroll(id('unit-input'), 2000, { ms: 1000, after: 250 })
      await rig.tap(id('new-case-modal-submit'), { after: 700 })
      await rig.tap(page.locator('[data-capture-alert] button', { hasText: 'Create Case' }), { after: 300 })
      await rig.until(id('add-location-button'))
      await rig.hold(1700)
      rig.mark('created')
    },
  },
  {
    name: 'import',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await take()
      await rig.hold(400)
      await rig.tap(id('import-location-button'), { after: 1000 })
      rig.mark('picker')
      await rig.tap(page.getByRole('button', { name: 'Select JSON file from device' }), { after: 200 })
      await rig.until(id('terminal-review-cta'))
      await rig.hold(1500)
      rig.mark('read')
      await rig.tap(id('terminal-review-cta'), { after: 1500 })
      rig.mark('review')
      await rig.scroll(page.getByText('REQUESTING OFFICER').first(), 2000, { ms: 2400, after: 1300 })
      rig.mark('reviewed')
      await rig.tap(id('import-result-done'), { after: 300 })
      await rig.until(id('add-location-button'))
      await rig.hold(1400)
      rig.mark('filed')
    },
  },
  {
    // A second site, added on foot: GPS fills in the address.
    name: 'gps',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const here = PLACES[1]
      await page.context().setGeolocation({ latitude: here.lat, longitude: here.lng, accuracy: 5 })
      await take()
      await rig.hold(400)
      await rig.tap(id('add-location-button'), { after: 900 })
      rig.mark('form')
      await rig.tap(id('location-name-input'), { after: 150 })
      await rig.type(here.business, { cps: 26, after: 350 })
      await rig.tap(id('use-current-location-button'), { after: 200 })
      await rig.until(id('new-location-modal-location-form-coordinates'), { max: 15000 })
      await rig.hold(1700)
      rig.mark('fixed')
      await rig.scroll(id('location-name-input'), 150, { ms: 600, after: 200 })
      await rig.tap(seen(page.getByPlaceholder('Contact person name')), { after: 150 })
      await rig.type('Dana Whitlock', { cps: 26, after: 250 })
      await rig.tap(seen(page.getByPlaceholder('(555) 123-4567')), { after: 150 })
      await rig.type('289-555-0168', { cps: 26, after: 1500 })
      rig.mark('contact')
      await rig.tap(id('new-location-modal-submit'), { after: 400 })
      rig.mark('created')
    },
  },
  {
    // Open the imported site and walk the wizard's drawer to the time offset step.
    name: 'wizard',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      // Creating a location opens its wizard; return to the case list for a clean start.
      await rig.untilOffCamera(id('header-menu-button'))
      await rig.settle(4200) // let the "Location Created" toast clear the header
      await id('header-menu-button').click()
      await rig.settle(900)
      await seen(page.getByRole('button', { name: 'Back to Cases list' })).click()
      await rig.untilOffCamera(id('add-location-button'))
      await rig.settle(800)
      await take()
      await rig.hold(1100)
      rig.mark('list')
      await rig.tap(seen(page.getByRole('button', { name: `Location: ${JOB.site.business}` })), { after: 300 })
      await rig.until(id('header-menu-button'))
      await rig.hold(1500)
      rig.mark('opened')
      await rig.scroll(id('requester-name-input'), 420, { ms: 1100, after: 700 })
      await rig.tap(id('header-menu-button'), { after: 1300 })
      rig.mark('steps')
      await rig.tap(seen(page.getByRole('button', { name: /^Navigate to Requested Scope/ })), { after: 1900 })
      rig.mark('scope')
      await rig.tap(id('header-menu-button'), { after: 1000 })
      await rig.tap(seen(page.getByRole('button', { name: /^Navigate to Recovery Location/ })), { after: 1900 })
      rig.mark('recovery')
      await rig.tap(id('header-menu-button'), { after: 1100 })
      rig.mark('drawer')
      await rig.tap(seen(page.getByRole('button', { name: /^Navigate to Time Offset/ })), { after: 300 })
      await rig.until(id('get-current-time-button'))
      await rig.hold(900)
    },
  },
  {
    name: 'time',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      // The clock capture is built for a phone held in landscape, so the camera sees it sideways.
      await page.evaluate(() => { window.__captureCamera = 'sideways' })
      await rig.settle(1500) // NTP panel settles
      await take()
      await rig.hold(1400)
      rig.mark('synced')
      await rig.scroll(id('get-current-time-button'), 400, { ms: 900, after: 300 })
      await rig.tap(id('ocr-capture-button'), { after: 300 })
      await rig.until(seen(page.getByRole('button', { name: 'Capture DVR timestamp' })))
      await rig.hold(1700)
      rig.mark('aimed')
      await rig.tap(seen(page.getByRole('button', { name: 'Capture DVR timestamp' })), { after: 200 })
      await rig.until(id('confirm-button'), { max: 20000 })
      await rig.hold(2000)
      rig.mark('read')
      await rig.tap(id('confirm-button'), { after: 300 })
      await rig.until(id('get-current-time-button'))
      await rig.hold(1500)
      await rig.scroll(id('get-current-time-button'), 2000, { ms: 1500, after: 2200 })
      rig.mark('offset')
    },
  },
  {
    // The recorder itself: where it is, how it records, how long its footage will last, its cameras.
    name: 'dvr',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      // Back at the first site: the camera position is a few metres from its pin.
      await page.context().setGeolocation({ latitude: JOB.site.lat + 0.00006, longitude: JOB.site.lng + 0.00009, accuracy: 4 })
      await rig.settle(3500) // the "Time Offset Calculated" toast clears the header
      await id('header-menu-button').click()
      await rig.settle(900)
      await button(/^Navigate to DVR Information/).click()
      await rig.untilOffCamera(id('dvr-location'))
      await rig.settle(900)
      await take()
      await rig.hold(900)
      rig.mark('open')
      await rig.tap(id('dvr-location'), { after: 150 })
      await rig.type('Back office, under the till', { cps: 26, after: 300 })
      await rig.tap(id('serial-model-number'), { after: 150 })
      await rig.type('HN808-21-04417', { cps: 26, after: 500 })
      rig.mark('typed')
      await rig.scroll(id('dvr-location'), 560, { ms: 1000, after: 300 })
      await rig.tap(id('number-of-channels'), { after: 150 })
      await rig.type('8', { after: 200 })
      await rig.tap(id('active-cameras'), { after: 150 })
      await rig.type('5', { after: 300 })
      await rig.tap(id('recording-continuous'), { after: 900 })
      rig.mark('recording')
      await rig.scroll(id('number-of-channels'), 2000, { ms: 900, after: 400 })
      await rig.tap(button('First Recorded Date Available'), { after: 1200 })
      rig.mark('calendar')
      // The grid also shows next month's first days, greyed out: take the first "1", not the last.
      await rig.tap(page.getByRole('button', { name: '1', exact: true }).filter({ visible: true }).first(), { after: 500 })
      await rig.tap(button('Done'), { after: 1200 })
      await rig.scroll(id('number-of-channels'), 2000, { ms: 700, after: 2600 })
      rig.mark('status')
      await rig.tap(id('next-button'), { after: 300 })
      await rig.until(id('camera-0-name'))
      await rig.hold(900)
      rig.mark('cameras')
      await rig.tap(id('camera-0-name'), { after: 150 })
      await rig.type('CH3 - Till', { cps: 26, after: 500 })
      await rig.tap(id('camera-gps-0-button'), { after: 2400 })
      rig.mark('camera-done')
      // Nothing was "saved" by hand: the step list shows what is already on record.
      await rig.tap(id('header-menu-button'), { after: 2000 })
      rig.mark('saved')
      await seen(page.getByRole('button', { name: 'Close menu' })).click()
      await rig.settle(900)
    },
  },
  {
    name: 'media',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      await page.evaluate(() => { window.__captureCamera = 'portrait' })
      await take()
      await rig.hold(500)
      await rig.tap(id('header-menu-button'), { after: 1000 })
      if (!(await shown(button('Open camera to capture media')))) await rig.tap(button('Media section'), { after: 600 })
      rig.mark('drawer')
      await rig.scroll(button('Media section'), 400, { ms: 600, after: 250 })
      rig.mark('camera')
      await rig.tap(button('Open camera to capture media'), { after: 300 })
      await rig.until(id('capture-button'))
      await rig.hold(1500)
      rig.mark('viewfinder')
      await rig.tap(id('capture-button'), { after: 200 })
      await rig.until(id('save-photo-button'))
      await rig.hold(900)
      await rig.tap(id('metadata-filename-input'), { after: 150 })
      await rig.type('recorder-clock', { cps: 26, after: 250 })
      await rig.tap(id('metadata-caption-input'), { after: 150 })
      await rig.type('Recorder clock, CAM 03.', { cps: 26, after: 1500 })
      rig.mark('described')
      await rig.tap(id('save-photo-button'), { after: 300 })
      await rig.until(id('header-menu-button'))
      await rig.hold(2400)
      rig.mark('saved')
    },
  },
  {
    name: 'notes',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      // Saving returns to the wizard with its drawer as it was left; start from a closed drawer.
      await rig.settle(2500)
      if (await shown(button('Close menu'))) { await button('Close menu').click(); await rig.settle(900) }
      await take()
      await rig.hold(600)
      await rig.tap(id('header-menu-button'), { after: 1300 })
      rig.mark('drawer')
      await rig.tap(button(/^Navigate to Notes/), { after: 300 })
      await rig.until(button('Next: Completion'))
      await rig.hold(2200)
      rig.mark('generated')
      await rig.tap(seen(page.getByText('+ add note')).first(), { after: 300 })
      await rig.type('Owner unlocked the back office.', { cps: 26, after: 2000 })
      rig.mark('added')
    },
  },
  {
    name: 'report',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      await take()
      await rig.hold(400)
      await rig.tap(button('Next: Completion'), { after: 300 })
      await rig.until(id('use-current-completed-time'))
      await rig.hold(1100)
      rig.mark('summary')
      await rig.tap(id('use-current-completed-time'), { after: 700 })
      await rig.tap(id('completed-by'), { after: 150 })
      await rig.type('Cst. Jonah Reyes', { cps: 26, after: 600 })
      rig.mark('signed')
      await rig.tap(id('preview-pdf'), { after: 300 })
      await rig.until(button('Share/Export'))
      await rig.hold(1600)
      rig.mark('pdf')
      await rig.scroll(page.frameLocator('iframe').locator('body'), 950, { ms: 2600, after: 1600 })
      rig.mark('read')
    },
  },
  {
    // Mark the site complete and land on the dashboard, which now has something to show.
    name: 'dashboard',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      await button('Close preview').click()
      await rig.settle(1000)
      await take()
      await rig.hold(600)
      await rig.tap(id('submit-button'), { after: 900 })
      rig.mark('completed')
      await rig.tap(page.locator('[data-capture-alert] button', { hasText: 'Go to Dashboard' }), { after: 300 })
      await rig.until(id('dashboard-search-input'))
      rig.mark('landed')
      await rig.hold(2200)
      rig.mark('overview')
      await rig.scroll(id('dashboard-search-input'), 420, { ms: 1400, after: 2000 })
      rig.mark('progress')
    },
  },
  {
    name: 'map',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      const button = name => seen(page.getByRole('button', { name }))
      // Off camera: a third site, so the map has three pins to show.
      const third = PLACES[2]
      await page.locator('a', { hasText: 'Cases' }).first().click()
      await rig.untilOffCamera(id('add-location-button'))
      await rig.settle(600)
      await id('add-location-button').click()
      await rig.untilOffCamera(id('location-name-input'))
      await rig.settle(500)
      await page.context().setGeolocation({ latitude: third.lat, longitude: third.lng, accuracy: 5 })
      await id('location-name-input').fill(third.business)
      await id('use-current-location-button').click()
      await rig.untilOffCamera(id('new-location-modal-location-form-coordinates'), { max: 20000 })
      await rig.settle(1200)
      console.log('[map] third site fix:', await id('new-location-modal-location-form-coordinates').getAttribute('aria-label'))
      await id('new-location-modal-submit').click()
      await rig.untilOffCamera(id('header-menu-button'))
      await rig.settle(4200)
      await id('header-menu-button').click()
      await rig.settle(900)
      await button('Back to Cases list').click()
      await rig.untilOffCamera(id('add-location-button'))
      await rig.settle(900)

      await take()
      await rig.hold(1000)
      rig.mark('list')
      await rig.tap(page.locator('a', { hasText: 'Map' }).first(), { after: 800 })
      rig.mark('picker')
      await rig.tap(seen(page.locator('[data-testid^="map-picker-row-"]')), { after: 200 })
      // The basemap style and the pins arrive in real time; keep rolling until the map is still.
      const settled = () => page.evaluate(() => Boolean(window.__captureMap && window.__captureMap.loaded() && !window.__captureMap.isMoving() && window.__captureMap.getZoom() > 10))
      for (let i = 0; i < 240 && !(await settled()); i++) { await page.waitForTimeout(60); await rig.frame() }
      await rig.hold(2000)
      rig.mark('pins')
      const project = () => page.evaluate(([lng, lat]) => { const point = window.__captureMap.project([lng, lat]); return { x: point.x, y: point.y } }, [JOB.site.lng, JOB.site.lat])
      const moving = () => page.evaluate(() => window.__captureMap.isMoving())
      // Zoomed out, nearby sites share a cluster badge. Tapping it closes in until they separate.
      for (let attempt = 0; attempt < 2 && !(await shown(id('detail-back-button'))); attempt++) {
        await rig.tap(await project(), { after: 400 })
        for (let i = 0; i < 120 && (await moving()); i++) await rig.frame()
        await rig.hold(1000)
        if (attempt === 0) rig.mark('closer')
      }
      await rig.until(id('detail-back-button'))
      await rig.hold(2400)
      rig.mark('detail')
    },
  },
  {
    // Settings: the defaults a unit sets once.
    name: 'defaults',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await id('detail-back-button').click()
      await rig.settle(900)
      await page.locator('a', { hasText: 'Dashboard' }).first().click()
      await rig.untilOffCamera(id('dashboard-search-input'))
      await rig.settle(900)
      await rig.scroll(id('dashboard-search-input'), -2000, { ms: 300, after: 300, showTouch: false })
      await take()
      await rig.hold(600)
      await rig.tap(id('dashboard-header-settings-button'), { after: 1600 })
      rig.mark('menu')
      await rig.tap(id('settings-row-media-capture'), { after: 1500 })
      await rig.scroll(id('video-quality-picker-selector'), 320, { ms: 1000, after: 1000 })
      rig.mark('capture')
      await rig.tap(id('settings-back-button'), { after: 800 })
      await rig.tap(id('settings-row-location'), { after: 2000 })
      rig.mark('gps')
      await rig.tap(id('settings-back-button'), { after: 800 })
      await rig.tap(id('settings-row-time-sync'), { after: 2200 })
      rig.mark('time')
      await rig.tap(id('settings-back-button'), { after: 900 })
      rig.mark('back')
    },
  },
  {
    // The first screen of agency cloud setup. Going further needs a real Supabase account.
    name: 'cloud',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await take()
      await rig.hold(700)
      await rig.scroll(id('settings-row-export-security'), 400, { ms: 700, after: 400 })
      await rig.tap(id('settings-row-cloud-sync'), { after: 2000 })
      rig.mark('page')
      await rig.tap(id('cloud-sync-setup-button'), { after: 3200 })
      rig.mark('setup')
      await id('agency-cloud-wizard-cancel').click()
      await rig.settle(900)
      if (await page.locator('[data-capture-alert] button').count()) { await page.locator('[data-capture-alert] button').last().click(); await rig.settle(900) }
      await id('settings-back-button').click()
      await rig.settle(900)
      await id('settings-close-button').click()
      await rig.settle(1000)
    },
  },
  {
    name: 'settings',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await take()
      await rig.hold(600)
      await rig.tap(id('dashboard-header-settings-button'), { after: 1500 })
      rig.mark('menu')
      await rig.tap(id('settings-row-form-customization'), { after: 1400 })
      rig.mark('fields')
      await rig.tap(seen(page.getByText('Canvas', { exact: true })), { after: 900 })
      if (await page.locator('[data-capture-alert] button').count()) await rig.tap(page.locator('[data-capture-alert] button').last(), { after: 900 })
      rig.mark('profile')
      await rig.scroll(page.getByText('Submission Details').last(), 340, { ms: 1300, after: 1600 })
      rig.mark('tailored')
    },
  },
  {
    // Export encryption, then app lock: the two security pages, visited in one pass.
    name: 'protect',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      // Put the profile back so later steps see every screen.
      await rig.scroll(page.getByText('Submission Details').last(), -2000, { ms: 200, after: 200, showTouch: false })
      await seen(page.getByText('Forensic', { exact: true })).click()
      await rig.settle(700)
      if (await page.locator('[data-capture-alert] button').count()) { await page.locator('[data-capture-alert] button').last().click(); await rig.settle(700) }
      await id('settings-back-button').click()
      await rig.settle(900)
      await take()
      await rig.hold(900)
      rig.mark('menu')
      await rig.scroll(id('settings-row-export-security'), 160, { ms: 600, after: 300 })
      await rig.tap(id('settings-row-export-security'), { after: 1400 })
      await rig.tap(id('export-security-encryption-switch'), { after: 1800 })
      rig.mark('encrypted')
      await rig.tap(id('settings-back-button'), { after: 900 })
      rig.mark('back')
      await rig.tap(id('settings-row-security'), { after: 1500 })
      rig.mark('page')
      await rig.tap(id('app-lock-switch-switch'), { after: 1700 })
      await rig.tap(id('export-protection-switch-switch'), { after: 2200 })
      rig.mark('locked')
      await rig.tap(id('settings-back-button'), { after: 800 })
      await rig.tap(id('settings-close-button'), { after: 1200 })
      rig.mark('closed')
    },
  },
  {
    name: 'export',
    async run({ rig, page, take }) {
      await take()
      await rig.hold(500)
      await rig.tap(page.locator('a', { hasText: 'Export' }).first(), { after: 1200 })
      rig.mark('tab')
      await rig.tap(seen(page.locator('[data-testid^="export-case-checkbox-"]')), { after: 1800 })
      rig.mark('selected')
    },
  },
  {
    // Back to the case list, which is where the walkthrough ends and loops from.
    name: 'home',
    async run({ rig, page, take }) {
      const id = name => seen(page.getByTestId(name))
      await take()
      await rig.hold(500)
      await rig.tap(page.locator('a', { hasText: 'Cases' }).first(), { after: 300 })
      await rig.until(id('add-location-button'))
      await rig.hold(2500)
      rig.mark('home')
    },
  },
]
