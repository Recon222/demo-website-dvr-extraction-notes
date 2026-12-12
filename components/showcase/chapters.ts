/** Ordered to match the app’s feature catalog. Each rocker has a second view. */
export type Chapter = {
  slug: string
  label: string
  image?: string
  title: string
  copy: string
  short: string
  alt: string
  keys: [string, string]
  detail: { image: string; alt: string; copy: string; short: string }
}

export const preview: Chapter = {
  slug: 'calibration',
  label: 'Time offset',
  title: 'Two minutes\nahead.',
  copy: 'Photograph the DVR clock. Check the time DVREN read, then see which part of the recording covers your request.',
  short: 'Capture the DVR clock and check which time range to request.',
  alt: 'The DVR reads 16:04:43. Actual time is 16:02:43. The DVR is two minutes ahead.',
  keys: ['Time difference', 'Adjusted ranges'],
  detail: {
    image: 'adjusted-ranges',
    alt: 'Requested time 02:00 to 02:30. Adjusted DVR time 02:02 to 02:32.',
    copy: 'The request covers 02:00 to 02:30. On this DVR, that same stretch of footage starts at 02:02 and ends at 02:32.',
    short: 'For a 02:00 to 02:30 request, look for 02:02 to 02:32 on this DVR.',
  },
}

export const chapters: Chapter[] = [
  {
    slug: 'cases-locations',
    label: 'Cases & locations',
    title: 'One case.\nMany sites.',
    copy: 'Start with the occurrence number. Add each address to the case and keep its contacts, notes and recordings together.',
    short: 'File the contacts, notes and recordings for each address under one case.',
    alt: 'DVREN case dashboard with locations grouped by occurrence.',
    keys: ['Case list', 'Location'],
    detail: {
      image: 'site',
      alt: 'Location information for one address within the case.',
      copy: 'Each site gets its own record. When you return to the same address, duplicate the location to reuse its details.',
      short: 'Back at the same address? Duplicate the location to reuse its details.',
    },
  },
  {
    slug: 'import',
    label: 'Request import',
    title: 'Skip the\nretyping.',
    copy: 'Share the request from Mail or Files. DVREN reads the case number, addresses and time ranges on your phone.',
    short: 'Share a request from Mail or Files. DVREN reads it on your phone.',
    alt: 'A request imported into DVREN for review.',
    keys: ['Request', 'Review fields'],
    detail: {
      image: 'import',
      alt: 'A closer look at the request details extracted on the phone.',
      copy: 'Check what DVREN found against the original request. Correct a field or fill a gap before you save the case.',
      short: 'Check each field against the request and make corrections before saving.',
    },
  },
  {
    slug: 'notes',
    label: 'Notes wizard',
    title: 'Take notes\nas you go.',
    copy: 'Work through the visit one step at a time. Record who helped, which cameras you checked and what you recovered.',
    short: 'Record who helped, which cameras you checked and what you recovered.',
    alt: 'Point-form case notes for a visit to Main Street Laundry.',
    keys: ['Visit notes', 'Report'],
    detail: {
      image: 'reports',
      alt: 'Review screen for the PDF report built from the visit notes.',
      copy: 'The same information feeds your point-form notes and your formal report. Read it over before you send it.',
      short: 'Review your point-form notes and the report built from the same entries.',
    },
  },
  {
    slug: 'location',
    image: 'site',
    label: 'Location & GPS',
    title: 'Pin every\ncamera.',
    copy: 'Save an address with GPS or type it in. DVREN keeps the street address and coordinates together in the case.',
    short: 'Use GPS or type the address to save the site’s coordinates.',
    alt: 'Location details with the address and coordinates of a site.',
    keys: ['Site address', 'Camera pin'],
    detail: {
      image: 'cameras',
      alt: 'A named camera with its own latitude and longitude.',
      copy: 'Stand under a camera and save its position. Give it a name you’ll recognize when you review the footage.',
      short: 'Stand under each camera, save its position and give it a name.',
    },
  },
  {
    ...preview,
    slug: 'time-calibration',
    title: 'Find the right\nfootage.',
    detail: {
      ...preview.detail,
      copy: 'The request covers 02:00 to 02:30. DVREN adds the two-minute offset to both ends. On the DVR, look for 02:02 to 02:32.',
    },
    copy: 'DVREN checks your phone against a time server as you capture the DVR clock. Here, the recording runs two minutes fast.',
    short: 'DVREN checks the phone against a time server. This DVR runs two minutes fast.',
  },
  {
    slug: 'evidence-capture',
    label: 'Media capture',
    title: 'Filed as\nyou shoot.',
    copy: 'Take photos, shoot video or record audio from inside the location. Each file goes straight into that site’s folder.',
    short: 'Photos, video and audio go straight into the folder for this address.',
    alt: 'The location media library with photo, video and audio tabs.',
    keys: ['Media library', 'View photo'],
    detail: {
      image: 'evidence-capture',
      alt: 'Rear lot photograph saved with the site name and date.',
      copy: 'Open the rear lot photo. The file name, date and site are right there, even when you have a dozen other addresses to check.',
      short: 'The rear lot photo keeps its date and site name, right in the case.',
    },
  },
  {
    slug: 'reports',
    label: 'Reports',
    title: 'From notes\nto PDF.',
    copy: 'Review the locations, names, requested times and media inventory you captured on site. Generate the case report from those entries.',
    short: 'Review the details from your visit, then generate the case report as a PDF.',
    alt: 'Case completion details with options to preview the exported PDF and time offset report.',
    keys: ['Case notes', 'Time offset'],
    detail: {
      image: 'time-calibration',
      alt: 'The calibration data recorded for the time offset report.',
      copy: 'The time offset report documents the DVR timestamp, the clock check and the adjustment you used for the extraction.',
      short: 'Include the DVR timestamp, clock check and adjustment with your report.',
    },
  },
  {
    slug: 'map',
    label: 'Case map',
    title: 'Every site.\nOne map.',
    copy: 'See which locations are still open. Tap a pin for the address, contacts and notes from that visit.',
    short: 'Tap a pin for the address, contacts and notes from that visit.',
    alt: 'The case map showing pins for multiple locations.',
    keys: ['Case map', 'Site details'],
    detail: {
      image: 'site',
      alt: 'The location details for a site in the case.',
      copy: 'Need to arrange a return visit? Call or email the site contact or the requesting investigator from the map.',
      short: 'Call or email the site contact or investigator from the map.',
    },
  },
  {
    slug: 'secure-export',
    label: 'Encrypted export',
    title: 'One secure\nhandoff.',
    copy: 'Choose a single location or the whole case. Package the reports and media together in a password-protected archive.',
    short: 'Send one site or the whole case in a password-protected archive.',
    alt: 'Export options for building an encrypted case archive.',
    keys: ['Export case', 'Security'],
    detail: {
      image: 'security',
      alt: 'Face ID controls for app access and export protection.',
      copy: 'Set the archive password yourself. You can also require Face ID before someone exports a case from your phone.',
      short: 'Set the archive password and choose whether exports require Face ID.',
    },
  },
  {
    slug: 'settings',
    label: 'Settings',
    title: 'Your unit.\nYour forms.',
    copy: 'Set your defaults for capture, location and time checks. Choose the fields your team needs on a typical visit.',
    short: 'Choose defaults for capture and time checks, then tailor the form fields.',
    alt: 'Field settings for customizing the notes wizard.',
    keys: ['Form fields', 'Visit form'],
    detail: {
      image: 'site',
      alt: 'The form used to gather case details in DVREN.',
      copy: 'Keep routine questions in the wizard and hide the optional fields you rarely use. Required fields stay visible.',
      short: 'Hide rarely used questions. Required fields stay in the wizard.',
    },
  },
  {
    slug: 'on-device',
    label: 'Security & privacy',
    title: 'On your\nphone.',
    copy: 'DVREN keeps your case data in an encrypted database on your phone. Use Face ID to control access.',
    short: 'Your cases stay encrypted on your phone. Control access with Face ID.',
    alt: 'The DVREN biometric lock screen.',
    keys: ['Device lock', 'Security'],
    detail: {
      image: 'security',
      alt: 'Security settings for app lock, protected exports and device passcode fallback.',
      copy: 'Choose when to require Face ID. Lock the app when you leave it, protect exports or allow your device passcode as a fallback.',
      short: 'Choose when you need Face ID and whether to allow a passcode instead.',
    },
  },
]

export const stops = ['start', preview.slug, ...chapters.map(chapter => chapter.slug), 'try-dvren']
export const catalog = [preview, ...chapters]
export const number = (value: number) => String(value).padStart(2, '0')
export const screenPath = (slug: string) => '/showcase/screens/' + slug + '.webp'
