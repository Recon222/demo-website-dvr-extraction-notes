// The fictional job every clip follows. Nothing here is real: the police service, the town,
// the people, the occurrence number and the recorder brand are invented, phone numbers use the
// reserved 555-01xx range, and the coordinates sit in open water on Lake Ontario.
import { ll } from './geo.mjs'

/** The wall clock the app sees when a recording starts (Toronto time, clear of any DST change). */
export const NOW = '2026-03-26T14:36:00-04:00'
export const TIMEZONE = 'America/Toronto'

const at = (x, y) => { const [lng, lat] = ll(x, y); return { lat, lng } }

export const JOB = {
  caseNumber: 'LR26-041287',
  caseName: 'Wharf Street robbery',
  unit: 'Central Robbery',
  offence: 'Robbery',
  officer: { name: 'Mara Ellison', badge: '2291', phone: '289-555-0117', email: 'm.ellison@lakeshoreregional.example' },
  site: {
    business: 'Corner Lantern Market',
    address: '218 Wharf Street',
    city: 'Port Meridian',
    contact: 'Owen Tran',
    contactPhone: '289-555-0142',
    ...at(0, 0),
  },
  dvr: { makeModel: 'Halden HN-808', retention: '30 days', username: 'admin', password: 'Lantern#218' },
  window: { start: '2026-03-24 21:40', end: '2026-03-24 22:25', cameras: 'Cameras 2, 3 and 5' },
}

/** Other places in the same town, for the address search and the map. */
export const PLACES = [
  { business: JOB.site.business, address: JOB.site.address, city: JOB.site.city, lat: JOB.site.lat, lng: JOB.site.lng },
  { business: 'Harbour Pharmacy', address: '233 Wharf Street', city: 'Port Meridian', ...at(96, -58) },
  // The three case sites sit within about 250 m of each other. The app's map drops a pin that
  // lands exactly on the edge of its fitted view, and a tight cluster keeps every pin inside.
  { business: 'Meridian Self Storage', address: '40 Lantern Row', city: 'Port Meridian', ...at(-112, -248) },
  { business: 'Tidewater Transit Terminal', address: '12 Ferry Lane', city: 'Port Meridian', ...at(-128, 352) },
]

/** What the stubbed model returns for the request PDF (the demo's /api/extract contract). */
export const EXTRACTED = {
  occurrenceNumber: JOB.caseNumber,
  offenceType: JOB.offence,
  requestingOfficerName: JOB.officer.name,
  badgeNumber: JOB.officer.badge,
  requestingPhone: JOB.officer.phone,
  requestingEmail: JOB.officer.email,
  businessName: JOB.site.business,
  locationAddress: JOB.site.address,
  city: JOB.site.city,
  locationContactName: JOB.site.contact,
  locationContactPhone: JOB.site.contactPhone,
  dvrMakeModel: JOB.dvr.makeModel,
  dvrRetention: JOB.dvr.retention,
  hasVideoMonitor: 'Yes',
  dvrUsername: JOB.dvr.username,
  dvrPassword: JOB.dvr.password,
  extractionTimeFrames: [
    { extractionStartTime: JOB.window.start, extractionEndTime: JOB.window.end, timePeriodType: 'Actual Time', cameraDetails: JOB.window.cameras },
  ],
}

/** The request document, rendered to PDF at capture time and fed to the app's import. */
export const REQUEST_HTML = `<!doctype html><meta charset="utf-8">
<style>
  body { font: 11pt/1.5 Helvetica, Arial, sans-serif; margin: 48px 56px; color: #111; }
  h1 { font-size: 15pt; margin: 0 0 2px; } .sub { color: #555; margin-bottom: 18px; }
  table { border-collapse: collapse; width: 100%; margin: 10px 0 16px; }
  td { border: 1px solid #999; padding: 6px 9px; vertical-align: top; } td:first-child { width: 34%; background: #f1f1f1; font-weight: 600; }
  h2 { font-size: 11.5pt; margin: 16px 0 4px; }
</style>
<h1>Lakeshore Regional Police</h1>
<div class="sub">Video Recovery Request · Video Services Unit</div>
<table>
  <tr><td>Occurrence #</td><td>${JOB.caseNumber}</td></tr>
  <tr><td>Offence</td><td>${JOB.offence}</td></tr>
  <tr><td>Requesting officer</td><td>Det. ${JOB.officer.name} #${JOB.officer.badge}, ${JOB.unit}</td></tr>
  <tr><td>Phone / email</td><td>${JOB.officer.phone} · ${JOB.officer.email}</td></tr>
</table>
<h2>Recovery location</h2>
<table>
  <tr><td>Business</td><td>${JOB.site.business}</td></tr>
  <tr><td>Address</td><td>${JOB.site.address}, ${JOB.site.city}</td></tr>
  <tr><td>On-site contact</td><td>${JOB.site.contact} (manager), ${JOB.site.contactPhone}</td></tr>
</table>
<h2>Video required</h2>
<table>
  <tr><td>From</td><td>${JOB.window.start}</td></tr>
  <tr><td>To</td><td>${JOB.window.end}</td></tr>
  <tr><td>Time reference</td><td>Actual (wall-clock) time. The recorder clock may be off.</td></tr>
  <tr><td>Cameras</td><td>${JOB.window.cameras}: front entrance, till and rear lane</td></tr>
</table>
<h2>Recorder</h2>
<table>
  <tr><td>Make / model</td><td>${JOB.dvr.makeModel}</td></tr>
  <tr><td>Retention</td><td>${JOB.dvr.retention} before overwrite</td></tr>
  <tr><td>Login</td><td>${JOB.dvr.username} / ${JOB.dvr.password}</td></tr>
  <tr><td>Monitor on site</td><td>Yes</td></tr>
</table>`

/** The same request as plain text, for a source that reads text rather than a PDF. */
export const REQUEST_TEXT = `Lakeshore Regional Police
Video Recovery Request - Video Services Unit

Occurrence #: ${JOB.caseNumber}
Offence: ${JOB.offence}
Requesting officer: Det. ${JOB.officer.name} #${JOB.officer.badge}, ${JOB.unit}
Phone / email: ${JOB.officer.phone} / ${JOB.officer.email}

Recovery location
Business: ${JOB.site.business}
Address: ${JOB.site.address}, ${JOB.site.city}
On-site contact: ${JOB.site.contact} (manager), ${JOB.site.contactPhone}

Video required
From: ${JOB.window.start}
To: ${JOB.window.end}
Time reference: Actual (wall-clock) time. The recorder clock may be off.
Cameras: ${JOB.window.cameras}: front entrance, till and rear lane

Recorder
Make / model: ${JOB.dvr.makeModel}
Retention: ${JOB.dvr.retention} before overwrite
Login: ${JOB.dvr.username} / ${JOB.dvr.password}
Monitor on site: Yes`
