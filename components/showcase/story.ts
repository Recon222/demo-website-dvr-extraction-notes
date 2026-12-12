import narration from './narration.json'

export type Slug = keyof typeof narration
type Chapter = {
  slug: Slug
  label: string
  scene: string
  title: string
  copy: string
  short: string
  screen?: string
}

// A slash sets the desktop line break. The marked word is set in italic.
export const story: Chapter[] = [
  {
    slug: 'intro', label: 'The night shift', scene: 'A field story',
    title: 'The *night* /shift.',
    copy: 'A car leaves the lot at 2:13 a.m. Which camera caught it? Follow one CCTV request from the first address to the finished report.',
    short: 'A car leaves the lot at 2:13 a.m. Which camera caught it? Follow one CCTV request from the first address to the finished report.',
  },
  {
    slug: 'cases-locations', label: 'Cases & locations', scene: 'The laundromat',
    title: 'One *case.* /Two addresses.',
    copy: 'The laundromat has a camera. So does the shop across the road. Open one case and give each address its own notes, media and report.',
    short: 'Add both addresses to one case. Each site keeps its own notes, media and report.',
    screen: 'Case list with locations grouped by occurrence number',
  },
  {
    slug: 'import', label: 'Import request', scene: 'The inbox',
    title: 'It starts with /an *email.*',
    copy: 'Share the request from Mail or Files. Your phone reads the document on device. Check the address, case number and time window before you save.',
    short: 'Share the request from Mail or Files. Check the details your phone reads before you save.',
    screen: 'Importing an extraction request from a document',
  },
  {
    slug: 'notes', label: 'Notes wizard', scene: 'The front door',
    title: 'Who *let* /you in?',
    copy: 'The owner meets you at the door. Record who helped and where you found the recorder. The wizard turns your answers into notes you can review.',
    short: 'Record who helped and where the recorder was. Review the notes the wizard builds.',
    screen: 'The guided notes workflow for a location',
  },
  {
    slug: 'location', label: 'Location', scene: 'Rear lot',
    title: 'Which *camera* /had the angle?',
    copy: 'Stand beneath the camera and save its position. Give it a name you’ll recognize when you review the recordings back at the office.',
    short: 'Stand beneath the camera, save its position and give it a name.',
    screen: 'Camera details with a camera name, latitude, longitude and GPS accuracy',
  },
  {
    slug: 'time-calibration', label: 'Time offset', scene: 'The recorder',
    title: 'Two minutes / *ahead.*',
    copy: 'Photograph the DVR clock and check the time the app reads against a time server. The wagon left at 2:13. On this recorder, look for 2:15.',
    short: 'Check the DVR clock against a time server. The car left at 2:13. Look for 2:15 on this DVR.',
    screen: 'DVR time compared with actual time and a two-minute offset',
  },
  {
    slug: 'evidence-capture', label: 'Media capture', scene: 'The rear door',
    title: 'The *view* from /the doorway.',
    copy: 'Photograph the recorder and the view from the rear door. Capture a video or a voice note. Each file goes straight into the laundromat’s folder.',
    short: 'Photos, videos and voice notes go straight into the folder for this location.',
    screen: 'Photo, audio and video capture inside a location',
  },
  {
    slug: 'reports', label: 'Reports', scene: 'The sighting',
    title: 'There’s the / *wagon.*',
    copy: 'The rear camera caught it. Generate the case notes as a PDF. The time offset report includes the clock image and shows how you measured those two minutes.',
    short: 'The rear camera caught it. Generate the case notes and a report showing the clock offset.',
    screen: 'Report tools for the case notes and time offset',
  },
  {
    slug: 'map', label: 'Case map', scene: 'Across the road',
    title: 'One *stop* /left.',
    copy: 'The shop across the road is still on your list. Check the open locations on the case map and tap a pin to call ahead.',
    short: 'Check which sites are still open. Tap the shop’s pin to call before heading over.',
    screen: 'Case map showing the locations and their status',
  },
  {
    slug: 'secure-export', label: 'Encrypted export', scene: 'The handoff',
    title: 'Both visits, /one *file.*',
    copy: 'Choose a location or the whole case. Set a password to encrypt the reports and media together, ready to hand off to the investigator.',
    short: 'Export one site or both. Set a password to encrypt the reports and media together.',
    screen: 'Options to protect an exported case with a password',
  },
  {
    slug: 'settings', label: 'Settings', scene: 'Back at the office',
    title: 'Before the / *next call.*',
    copy: 'Set your profile for reports and choose the optional fields your team uses most. The required questions stay in the wizard.',
    short: 'Set your report profile. Choose the optional fields your team uses most.',
    screen: 'App preferences and report settings',
  },
  {
    slug: 'on-device', label: 'Security & privacy', scene: 'End of shift',
    title: 'The case /stays *local.*',
    copy: 'The lot is empty. Your case stays in an encrypted database on your phone, behind a biometric lock. You decide when to share it.',
    short: 'Your case stays encrypted on your phone, behind a biometric lock.',
    screen: 'Security and privacy on the device',
  },
]

export const number = (i: number) => String(i).padStart(2, '0')
export const screenshot = (slug: Slug) => '/showcase/screens/' + slug + '.webp'
export { narration }
