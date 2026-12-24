// The edit list. Every clip is cut from the segment masters that record.mjs writes; a part names
// a segment and, optionally, the marks (or seconds) to cut between. Parts join with a short
// dissolve.
//
// Loops: a clip opens on a held still of its own last frame, then dissolves into the action. So
// the last frame and the first frame are the same picture, the loop has no seam, and the poster
// (the first frame) shows the finished state of the feature rather than an empty screen.

export const SOURCE = 'demo' // this site's /demo, not the React Native app

/** One clip per feature slug in the site's catalog. `steps` is the script as a viewer sees it. */
export const CLIPS = [
  {
    slug: 'cases-locations',
    parts: [{ segment: 'cases' }],
    steps: 'Empty case list. Tap New case, type the occurrence number, a display name and the unit, scroll, Create Case, confirm the case number. The new case card appears.',
  },
  {
    slug: 'import',
    parts: [{ segment: 'import', to: 'reviewed' }],
    steps: 'Tap Import on the case, Pick File, choose the request PDF. The import log runs. Tap Review import and scroll the extracted officer, site, recorder and time-range fields.',
  },
  {
    slug: 'notes',
    parts: [{ segment: 'notes' }],
    steps: 'Open the wizard drawer from Time Offset, go to Notes. The point-form notes are already written from the entries so far. Tap + add note and type one more line.',
  },
  {
    slug: 'location',
    parts: [{ segment: 'gps', to: 'contact' }],
    steps: 'Tap Add Location, type the site name, tap Use Current Location. GPS coordinates land and the address fills in from them. Type the site contact and phone.',
  },
  {
    slug: 'time-calibration',
    parts: [{ segment: 'time' }],
    steps: 'On Time Offset tap Capture from DVR, allow the camera, aim at the recorder clock and capture. The clock is read by OCR. Use this & calculate, then scroll to the time difference and the adjusted DVR-time range.',
  },
  {
    slug: 'evidence-capture',
    parts: [{ segment: 'media', from: 'camera' }],
    steps: 'From the wizard drawer open the camera, allow it, take a photo of the recorder monitor, type a description, Save. Open the media library, where the photo is filed under the site.',
  },
  {
    slug: 'reports',
    parts: [{ segment: 'report' }],
    steps: 'Next: Completion. Scroll the summary, set the completion date, type who completed it, tap Preview / Export PDF and scroll the generated case notes.',
  },
  {
    slug: 'map',
    parts: [{ segment: 'map' }],
    steps: 'From the case list tap the Map tab, pick the case. Three sites are pinned. Tap a pin to open its location details.',
  },
  {
    slug: 'secure-export',
    parts: [{ segment: 'export', to: 'selected' }, { segment: 'protect', from: 'menu', to: 'encrypted' }],
    steps: 'Export tab: open the case and select one site, which arms Export 1 Location. Then Settings, Export Security: turn on Encrypt ZIP exports, which reveals the password mode and AES-256 strength.',
  },
  {
    slug: 'settings',
    parts: [{ segment: 'settings' }],
    steps: 'Open Settings, then Form Fields. Switch the profile to Limited, scroll the wizard screens and switch Cameras off and on.',
  },
  {
    slug: 'on-device',
    parts: [{ segment: 'lock' }, { segment: 'protect', from: 'back', to: 'locked' }],
    steps: 'Biometric lock screen: tap to scan, Authorized, the app opens. Then Settings, Security: turn on app lock and export protection.',
  },
]

/**
 * The landing walkthrough: one job from the lock screen to the finished case. `feature` tags a
 * part with the catalog slug it shows, which is how the EDL reports each feature's in and out
 * time inside the walkthrough.
 */
export const WALKTHROUGH = {
  slug: 'walkthrough',
  parts: [
    { segment: 'lock', feature: 'on-device' },
    { segment: 'cases', from: 0.3, feature: 'cases-locations' },
    { segment: 'import', from: 0.3, to: 'reviewed', feature: 'import' },
    { segment: 'gps', from: 'form', to: 'fixed', feature: 'location' },
    { segment: 'wizard', from: 'list', feature: 'notes' },
    { segment: 'time', from: 0.6, feature: 'time-calibration' },
    { segment: 'media', from: 'camera', to: 'described', feature: 'evidence-capture' },
    { segment: 'notes', from: 'drawer', to: 'generated', feature: 'notes' },
    { segment: 'report', from: 'summary', feature: 'reports' },
    { segment: 'map', from: 0.5, feature: 'map' },
    { segment: 'settings', from: 0.3, to: 'fields', feature: 'settings' },
    { segment: 'protect', from: 'menu', to: 'encrypted', feature: 'secure-export' },
    { segment: 'export', from: 0.3, to: 'pressed', feature: 'secure-export' },
    { segment: 'home' },
  ],
}

export const TIMING = {
  /** How long a clip rests on its opening still before the action starts. */
  hero: 1.0,
  /** The dissolve from that still into the action, and between parts. */
  dissolve: 0.4,
}

/** Printed in the EDL under "Missing, stubbed or faked". Keep it plain and complete. */
export const CAVEATS = [
  'Source for every clip in this set is this site\'s /demo (the browser build of the phone UI), not the React Native app.',
  'The phone screen is recorded at 402x874 pt. The demo lays out for 378x786; the capture stage widens it with CSS. Nothing in the demo source is changed.',
  'All data is fictional: the police service, town, people, occurrence number and recorder brand are invented, phone numbers are 555-01xx, and every coordinate is a point on open water in Lake Ontario.',
  'Map: there is no Mapbox token here and satellite tiles would show real places. The basemap is a drawn fictional town served to the app in place of the Mapbox style (fixtures/town.mjs). Pins, the bottom sheet and the detail card are the app\'s own.',
  'Address search and reverse geocoding: answered locally with the fictional town\'s addresses (routes.mjs).',
  'Request import: the PDF is a fictional request form generated at capture time and read by the demo\'s real in-browser PDF text extraction. The model reply is stubbed with the matching JSON (no model is called).',
  'Camera: Chromium\'s fake camera plays one drawn still of a recorder monitor (fixtures/camera.mjs). The viewfinder, the photo and the OCR are real: tesseract reads the clock from that frame.',
  'GPS: the browser\'s geolocation is set to the fictional site, so the app\'s own capture, accuracy badge and reverse geocode run for real.',
  'Wall clock: fixed to 2026-03-26 14:36 Toronto time and stepped frame by frame, so the time offset shown is the difference between that clock and the drawn recorder clock.',
  'Hidden on purpose: the demo\'s "In the demo" notices in Settings, the Skip button and the "Simulated scan" note on the lock screen, and the "Interactive demo" tag in the drawer footer. They describe the web demo, not the app.',
  'Encrypted export: the demo cannot produce an archive (it ends in a "Downloads aren\'t available in the demo" notice), so the secure-export clip stops at the armed Export button and shows the encryption settings. The walkthrough cuts as the Export button is pressed. No password prompt or share sheet is shown anywhere.',
  'The import log header reads "pdf-import · in-browser · cloud model via server proxy". That is the demo\'s wording, not the app\'s.',
  'Not shown at all: video and audio capture, camera naming with its own coordinates, duplicate location, the time-offset calibration report, cloud sync, the dashboard tab.',
  'The lock-screen scan is the demo\'s animation. No biometric check runs.',
]
