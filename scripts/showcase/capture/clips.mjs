// The edit list. Every clip is cut from the segment masters that record.mjs writes; a part names
// a segment and, optionally, the marks (or seconds) to cut between. Parts join with a short
// dissolve.
//
// There are two sources. `app` is the React Native app's own web export (tools/app-capture):
// the accurate, current UI. `demo` is this site's /demo, a hand-built copy of that UI. A clip
// lists the cut for each source it can come from; the editor uses `app` when its masters exist
// and falls back to `demo`.
//
// Loops: a clip opens on a held still of its own last frame, then dissolves into the action. So
// the last frame and the first frame are the same picture, the loop has no seam, and the poster
// (the first frame) shows the finished state of the feature rather than an empty screen.
import { LIVE_MAP } from './mapbox-token.mjs'

/**
 * One clip per feature slug. The slugs are the 23 of docs/concepts/v2/feature-catalog.json (on the
 * shared branch); the first eleven are also the site's current catalog. `steps` is the script as a
 * viewer sees it. A slug with no cut for the sources at hand is skipped and reported as missing.
 */
export const CLIPS = [
  {
    slug: 'cases-locations',
    app: [{ segment: 'cases' }],
    demo: [{ segment: 'cases' }],
    steps: {
      app: 'Empty case list. Tap New Case, type the occurrence number, a display name and the unit, scroll, Create Case, confirm the case number. The new case card appears.',
      demo: 'Empty case list. Tap New case, type the occurrence number, a display name and the unit, scroll, Create Case, confirm the case number. The new case card appears.',
    },
  },
  {
    slug: 'import',
    app: [{ segment: 'import', to: 'reviewed' }],
    demo: [{ segment: 'import', to: 'reviewed' }],
    steps: {
      app: 'Tap Import on the case, Pick File. The on-device import log runs: text extracted, the model reply parsed and validated, the location saved. Tap Review import and scroll the officer, site, recorder and time-range fields.',
      demo: 'Tap Import on the case, Pick File, choose the request PDF. The import log runs. Tap Review import and scroll the extracted officer, site, recorder and time-range fields.',
    },
  },
  {
    // In the 23-feature catalog "notes" is the step-by-step wizard and "case-notes" the notes screen.
    slug: 'notes',
    app: [{ segment: 'wizard', from: 'opened', to: 'drawer' }],
    demo: [{ segment: 'notes' }],
    steps: {
      app: 'A site\'s wizard opens on Submission Details, filled in by the import. Scroll to its location block, open the step menu, visit Requested Scope and Recovery Location, then open the menu again: every step with its status.',
      demo: 'Open the wizard drawer from Time Offset, go to Notes. The point-form notes are already written from the entries so far. Tap + add note and type one more line.',
    },
  },
  {
    slug: 'case-notes',
    app: [{ segment: 'notes' }],
    steps: {
      app: 'From Time Offset open the step menu and go to Notes. The point-form notes are already written from the entries so far, including the time offset. Tap + add note and type one more line.',
    },
  },
  {
    slug: 'location',
    app: [{ segment: 'gps', to: 'contact' }],
    demo: [{ segment: 'gps', to: 'contact' }],
    steps: {
      app: 'Tap Add Location, type the site name, tap Use Current Location. GPS coordinates land with an accuracy badge and the address fills in from them. Type the site contact and phone.',
      demo: 'Tap Add Location, type the site name, tap Use Current Location. GPS coordinates land and the address fills in from them. Type the site contact and phone.',
    },
  },
  {
    slug: 'time-calibration',
    app: [{ segment: 'time', from: 0.8 }],
    demo: [{ segment: 'time' }],
    steps: {
      app: 'Time Offset with the NTP panel synchronised. Scroll to Capture from DVR, aim the sideways-held phone at the recorder clock and capture. The detected timestamp is shown for review. Confirm & Calculate, then scroll to the time difference and the adjusted DVR-time range.',
      demo: 'On Time Offset tap Capture from DVR, allow the camera, aim at the recorder clock and capture. The clock is read by OCR. Use this & calculate, then scroll to the time difference and the adjusted DVR-time range.',
    },
  },
  {
    slug: 'dvr-details',
    app: [{ segment: 'dvr', from: 'open', to: 'recording' }, { segment: 'dvr', from: 'cameras', to: 'camera-done' }],
    steps: {
      app: 'DVR Information: type where the recorder sits and its serial, scroll, enter channels and active cameras, tick Continuous. Then Cameras: name a camera and capture its GPS position.',
    },
  },
  {
    slug: 'dvr-retention',
    app: [{ segment: 'dvr', from: 'recording', to: 'status' }],
    steps: {
      app: 'On DVR Information scroll to Retention Details, open First Recorded Date Available and pick a day. The screen works out the recorder\'s retention and, for the requested scope, how many days are left before it is overwritten.',
    },
  },
  {
    slug: 'autosave',
    app: [{ segment: 'dvr', from: 'open', to: 'typed' }, { segment: 'dvr', from: 'cameras', to: 'saved' }],
    steps: {
      app: 'Type into DVR Information with no Save button in sight, then name a camera and capture its position on the next step. Opening the step menu shows each step\'s status from what is already on record.',
    },
  },
  {
    slug: 'evidence-capture',
    app: [{ segment: 'media', from: 'camera', to: 'described' }],
    demo: [{ segment: 'media', from: 'camera' }],
    steps: {
      app: 'From the wizard drawer open Capture Media, take a photo of the recorder monitor, then name it and describe it on the Review Image screen.',
      demo: 'From the wizard drawer open the camera, allow it, take a photo of the recorder monitor, type a description, Save. Open the media library, where the photo is filed under the site.',
    },
  },
  {
    slug: 'reports',
    app: [{ segment: 'report', from: 0.6 }],
    demo: [{ segment: 'report' }],
    steps: {
      app: 'Next: Completion. Use Current Date/Time, type who completed it, tap Preview/Export Extraction Notes and scroll the generated report.',
      demo: 'Next: Completion. Scroll the summary, set the completion date, type who completed it, tap Preview / Export PDF and scroll the generated case notes.',
    },
  },
  {
    slug: 'map',
    app: [{ segment: 'map', from: 'picker' }],
    demo: [{ segment: 'map' }],
    steps: {
      app: 'From the case list tap the Map tab and pick the case. Three sites are pinned on the map, coloured by status. Tap a pin: the map closes in and the site\'s address, coordinates and contacts open.',
      demo: 'From the case list tap the Map tab, pick the case. Three sites are pinned. Tap a pin to open its location details.',
    },
  },
  {
    slug: 'secure-export',
    app: [{ segment: 'export', to: 'selected' }, { segment: 'protect', from: 'menu', to: 'encrypted' }],
    demo: [{ segment: 'export', to: 'selected' }, { segment: 'protect', from: 'menu', to: 'encrypted' }],
    steps: {
      app: 'Export tab: select the case, which arms the export for its completed site. Then Settings, Export Security: turn on Encrypt ZIP exports, which reveals the password mode and AES-256 strength.',
      demo: 'Export tab: open the case and select one site, which arms Export 1 Location. Then Settings, Export Security: turn on Encrypt ZIP exports, which reveals the password mode and AES-256 strength.',
    },
  },
  {
    slug: 'settings',
    app: [{ segment: 'defaults', from: 'menu' }],
    demo: [{ segment: 'settings' }],
    steps: {
      app: 'Settings: open Media Capture and scroll its quality, duration and GPS options, then Location (accuracy mode, timeout), then Time Sync (the NTP server region).',
      demo: 'Open Settings, then Form Fields. Switch the profile to Limited, scroll the wizard screens and switch Cameras off and on.',
    },
  },
  {
    slug: 'form-fields',
    app: [{ segment: 'settings' }],
    steps: {
      app: 'From the dashboard open Settings, then Form Fields. Switch the profile to Canvas and scroll the wizard steps it switches off.',
    },
  },
  {
    slug: 'dashboard',
    app: [{ segment: 'dashboard', from: 0.3 }],
    steps: {
      app: 'Complete Location, then Go to Dashboard. The dashboard shows the case, extraction progress and the retention view, with one site complete and one in the queue.',
    },
  },
  {
    slug: 'agency-cloud',
    app: [{ segment: 'cloud' }],
    steps: {
      app: 'Settings, Cloud Sync, Set up agency cloud. The setup opens on its first step, Connect your Supabase account. The clip stops there: going on needs a real account.',
    },
  },
  {
    slug: 'on-device',
    app: [{ segment: 'protect', from: 'encrypted', to: 'locked' }],
    demo: [{ segment: 'lock' }, { segment: 'protect', from: 'back', to: 'locked' }],
    steps: {
      app: 'From Export Security go back to Settings and open Security: turn on app lock and export protection, each behind a Face ID check.',
      demo: 'Biometric lock screen: tap to scan, Authorized, the app opens. Then Settings, Security: turn on app lock and export protection.',
    },
  },
]

/**
 * The landing walkthrough: one job from the first screen to the finished case. `feature` tags a
 * part with the catalog slug it shows, which is how the EDL reports each feature's in and out
 * time inside the walkthrough.
 */
export const WALKTHROUGH = {
  slug: 'walkthrough',
  app: [
    { segment: 'cases', from: 0.3, feature: 'cases-locations' },
    { segment: 'import', from: 0.3, to: 'reviewed', feature: 'import' },
    { segment: 'gps', from: 'form', to: 'fixed', feature: 'location' },
    { segment: 'wizard', from: 'list', to: 'opened', feature: 'notes' },
    { segment: 'time', from: 'synced', feature: 'time-calibration' },
    { segment: 'media', from: 'camera', to: 'described', feature: 'evidence-capture' },
    { segment: 'notes', from: 'drawer', to: 'generated', feature: 'case-notes' },
    { segment: 'report', from: 'summary', feature: 'reports' },
    { segment: 'dashboard', from: 'completed', to: 'overview', feature: 'dashboard' },
    { segment: 'map', from: 'picker', feature: 'map' },
    { segment: 'protect', from: 'menu', to: 'encrypted', feature: 'secure-export' },
    { segment: 'export', from: 0.3, feature: 'secure-export' },
    { segment: 'home' },
  ],
  demo: [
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

/** Catalog slugs with no clip, and why. Printed in the EDL. */
export const MISSING = [
  { slug: 'media-library', why: 'The app\'s library screen opens in the web build and lists the captured files, but its photo tiles fail to load their images there, so it would show placeholders. Not recorded. The demo has a library, in an older design.' },
  { slug: 'media-document', why: 'Depends on the media library: photos can be gathered into the document in the web build, but with placeholder tiles, and PDF creation was not tried. Not recorded.' },
  { slug: 'case-map-export', why: 'Export Map writes a file and hands it to the share sheet. Neither exists in a browser. Not recorded.' },
  { slug: 'team-devices', why: 'Enrolling and joining devices needs a live agency cloud (a real Supabase project) and a QR scan. Not recorded.' },
  { slug: 'cloud-sync', why: 'The connected state needs a live agency cloud. Only the first setup screen can be shown honestly (see agency-cloud). Not recorded.' },
]

/** Printed in the EDL under "Missing, stubbed or faked", per source in use. Plain and complete. */
export const CAVEATS = {
  shared: [
    'All data is fictional: the police service, town, people, addresses, occurrence number and recorder brand are invented, and phone numbers are 555-01xx.',
    LIVE_MAP
      ? 'Map tiles are live Mapbox satellite imagery, so re-recording the map needs a Mapbox public token on the machine (NEXT_PUBLIC_MAPBOX_TOKEN in the environment or in the git-ignored .env.local). The token is not in the repository. The pins sit on Exhibition Place in Toronto, which is public, city-owned event ground (halls, a stadium, parking lots); the business names and street addresses shown for them are invented and do not match the real labels on the imagery. Coordinates on screen are therefore real points on that public ground.'
      : 'No Mapbox token was available, so the map is a drawn fictional town served in place of Mapbox\'s style (fixtures/town.mjs), and every coordinate on screen is a point on open water in Lake Ontario.',
    'Wall clock: fixed to 2026-03-26 14:36 Toronto time and stepped frame by frame, so the time offset shown is the difference between that clock and the drawn recorder clock.',
    'Address search and reverse geocoding are answered locally with the fictional town\'s addresses (routes.mjs). No request leaves the machine.',
    'GPS: the browser\'s geolocation is set to the fictional site, so the capture, accuracy badge and reverse geocode in the footage are the UI\'s own.',
  ],
  app: [
    'Source is the real app (Recon222/DVR-Extraction-Notes-ReactNative) built with `expo export -p web` in a scratch clone and run in headless Chromium at 402x874 pt. Its screens, navigation, forms, validation, database, notes and report generation are the app\'s own code. Nothing is pushed to the app repository.',
    'Drawn by the capture stage, not by the app: the iOS status bar (9:41, signal, Wi-Fi, battery), the Dynamic Island and the home indicator. Safe-area insets are set to an iPhone 16 Pro\'s.',
    'System alerts ("Confirm Case Number", "Location Complete") are a look-alike of the iOS alert drawn in the page. On a phone iOS draws them.',
    'Switches and text inputs are react-native-web\'s, so a toggle looks like the web control rather than the iOS switch. The system font is the browser\'s, not San Francisco.',
    'Five small source patches are applied in the scratch clone (tools/app-capture/app-web.patch): the SQLCipher check is skipped on web (the browser database is not encrypted), header padding uses the iOS value on web, the date picker\'s iOS calendar sheet is also used on web, and two seams take capture fixtures (below).',
    'Request import: the system file picker is not shown. A stand-in "picks" the fictional request, a stand-in returns its text in place of the native PDF extractor, and the on-device model\'s reply is a canned JSON. The log, parsing, validation, review screen and saved location are the app\'s own.',
    'Time sync: a browser cannot send UDP, so a stand-in answers the app\'s NTP requests with the page clock. The app\'s own RFC 5905 handling runs on that reply, but the panel\'s "time.nrc.ca" reading did not come from NRC.',
    'Clock capture: the camera is a drawn still of a recorder monitor, shown sideways because the screen is designed for a phone held in landscape. The OCR result is a stand-in that returns the clock text on that still. ML Kit does not run. The crop, the parsed timestamp and the offset maths are the app\'s own. The app shows no confidence score here (the demo does).',
    'Media capture: a stand-in for VisionCamera feeds the same drawn still to the app\'s capture screen and takes the photo from it. Video and audio capture are not shown.',
    'Report preview: the app\'s WebView is replaced by an iframe showing the same generated HTML.',
    'Face ID: a stand-in reports Face ID hardware and approves every check, which is what lets the Security settings switch on. No Face ID sheet appears and no lock screen is shown.',
    'Case map: `@rnmapbox/maps` has no usable web build, so a stand-in implements the part of it the app uses on mapbox-gl. The pins, their status colours, clustering, the camera moves, the controls, the bottom sheet and the detail card are the app\'s own.',
    'Not shown from the app: the splash video, the lock screen, archive creation, the share sheet, cloud sync.',
  ],
  demo: [
    'Source is this site\'s /demo, a hand-built browser copy of the phone UI, not the React Native app. It can lag the app.',
    'The phone screen is recorded at 402x874 pt. The demo lays out for 378x786; the capture stage widens it with CSS. Nothing in the demo source is changed.',
    'Map (demo): pins, the bottom sheet and the detail card are the demo\'s own. The demo drops a pin that lands exactly on the edge of its fitted view, so the three sites are kept close together.',
    'Settings, Form Fields (demo): the profile options break mid-word ("Forens/ic", "Canva/s") at this width. The app does not; prefer the app-sourced clip.',
    'Request import (demo): the PDF is a fictional request form generated at capture time and read by the demo\'s real in-browser PDF text extraction. The model reply is stubbed with the matching JSON.',
    'Camera (demo): Chromium\'s fake camera plays one drawn still of a recorder monitor. The viewfinder, the photo and the OCR are real: tesseract reads the clock from that frame.',
    'Hidden on purpose in demo footage: the demo\'s "In the demo" notices in Settings, the Skip button and the "Simulated scan" note on the lock screen, and the "Interactive demo" tag in the drawer footer.',
    'Encrypted export (demo): the demo cannot produce an archive, so the clip stops at the armed Export button and shows the encryption settings.',
    'The lock-screen scan (demo) is an animation. No biometric check runs.',
  ],
}
