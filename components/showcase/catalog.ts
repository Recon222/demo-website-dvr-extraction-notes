/**
 * The tour's content: acts (the stages of the job) holding chapters (features).
 * Everything on the page is derived from this list. No layout assumes a count.
 *
 * Entries flagged `placeholder` are stand-ins that pad the tour to its expected
 * length until the shared feature catalog lands. They are labelled as drafts on
 * the page and reuse existing screens.
 */
export type Chapter = {
  slug: string
  label: string
  /** Two lines, split on "\n". */
  title: string
  copy: string
  short: string
  alt: string
  /** Poster file stem under /showcase/screens. Defaults to the slug. */
  screen?: string
  placeholder?: true
}

export type Act = {
  slug: string
  /** One word, set large on the act opener. */
  word: string
  label: string
  summary: string
  chapters: Chapter[]
}

const acts: Act[] = [
  {
    slug: 'act-request',
    word: 'Request',
    label: 'The request',
    summary: 'A request arrives. Open the case, read it in and know what you are going for.',
    chapters: [
      {
        slug: 'cases-locations',
        label: 'Cases & locations',
        title: 'One case.\nMany sites.',
        copy: 'Start with the occurrence number. Add each address to the case and keep its contacts, notes and recordings together.',
        short: 'File the contacts, notes and recordings for each address under one case.',
        alt: 'DVREN case dashboard with locations grouped by occurrence.',
      },
      {
        slug: 'import',
        label: 'Request import',
        title: 'Skip the\nretyping.',
        copy: 'Share the request from Mail or Files. DVREN reads the case number, addresses and time ranges on your phone.',
        short: 'Share a request from Mail or Files. DVREN reads it on your phone.',
        alt: 'A request imported into DVREN for review.',
      },
      {
        slug: 'review-fields',
        label: 'Review fields',
        title: 'Check what\nwas read.',
        copy: 'Compare each field with the original request. Correct a value or fill a gap before the case is saved.',
        short: 'Check each field against the request before saving.',
        alt: 'Imported request fields open for review.',
        screen: 'import',
        placeholder: true,
      },
      {
        slug: 'requested-times',
        label: 'Requested times',
        title: 'Know the\nwindow.',
        copy: 'Each location carries the time ranges the investigator asked for, so you know what to pull before you arrive.',
        short: 'Every location lists the time ranges you were asked for.',
        alt: 'Requested time ranges listed for a location.',
        screen: 'adjusted-ranges',
        placeholder: true,
      },
    ],
  },
  {
    slug: 'act-on-site',
    word: 'On site',
    label: 'On site',
    summary: 'At the address. Record who helped, what is installed and where each camera looks.',
    chapters: [
      {
        slug: 'notes',
        label: 'Notes wizard',
        title: 'Take notes\nas you go.',
        copy: 'Work through the visit one step at a time. Record who helped, which cameras you checked and what you recovered.',
        short: 'Record who helped, which cameras you checked and what you recovered.',
        alt: 'Point-form case notes for a visit to Main Street Laundry.',
      },
      {
        slug: 'location',
        label: 'Location & GPS',
        title: 'Pin every\naddress.',
        copy: 'Save an address with GPS or type it in. DVREN keeps the street address and coordinates together in the case.',
        short: 'Use GPS or type the address to save the site’s coordinates.',
        alt: 'Location details with the address and coordinates of a site.',
        screen: 'site',
      },
      {
        slug: 'cameras',
        label: 'Camera pins',
        title: 'Name each\ncamera.',
        copy: 'Stand under a camera and save its position. Give it a name you will recognise when you review the footage.',
        short: 'Stand under each camera, save its position and name it.',
        alt: 'A named camera with its own latitude and longitude.',
        placeholder: true,
      },
      {
        slug: 'evidence-capture',
        label: 'Media capture',
        title: 'Filed as\nyou shoot.',
        copy: 'Take photos, shoot video or record audio from inside the location. Each file goes straight into that site’s folder.',
        short: 'Photos, video and audio go straight into the folder for this address.',
        alt: 'The location media library with photo, video and audio tabs.',
      },
      {
        slug: 'site-contacts',
        label: 'Site contacts',
        title: 'Who let\nyou in.',
        copy: 'Keep the owner, the manager and whoever knows the DVR password with the address they belong to.',
        short: 'Keep each site’s contacts with its address.',
        alt: 'Contact details stored with a location.',
        screen: 'site',
        placeholder: true,
      },
      {
        slug: 'return-visit',
        label: 'Return visits',
        title: 'Back at the\nsame door.',
        copy: 'Duplicate a location you have visited before. Its address, contacts and camera names come with it.',
        short: 'Duplicate a location to reuse its details.',
        alt: 'A duplicated location ready for a return visit.',
        screen: 'cases-locations',
        placeholder: true,
      },
    ],
  },
  {
    slug: 'act-clock',
    word: 'Clock',
    label: 'The clock',
    summary: 'The recorder’s clock is rarely right. Measure the error and pull the footage you were asked for.',
    chapters: [
      {
        slug: 'time-calibration',
        label: 'Time offset',
        title: 'Find the right\nfootage.',
        copy: 'Photograph the DVR clock. DVREN checks your phone against a time server as you capture it and works out the difference.',
        short: 'Capture the DVR clock and DVREN works out how far it is off.',
        alt: 'The time offset screen comparing the DVR clock with the actual time.',
      },
      {
        slug: 'adjusted-ranges',
        label: 'Adjusted ranges',
        title: 'Their time.\nYour time.',
        copy: 'DVREN applies the offset to both ends of every requested range and shows the times to look for on the recorder.',
        short: 'See each requested range in the recorder’s own time.',
        alt: 'Requested ranges shown next to the adjusted DVR ranges.',
        placeholder: true,
      },
      {
        slug: 'clock-check',
        label: 'Clock check',
        title: 'A phone you\ncan trust.',
        copy: 'Before the offset is saved, the phone’s own clock is compared with a time server and the result is recorded.',
        short: 'The phone’s clock is checked against a time server first.',
        alt: 'The time server check recorded with the offset.',
        screen: 'time-calibration',
        placeholder: true,
      },
      {
        slug: 'offset-report',
        label: 'Offset report',
        title: 'Show your\nworking.',
        copy: 'The DVR timestamp, the clock check and the adjustment you used are written into their own report.',
        short: 'The offset and how you measured it go into a report.',
        alt: 'The time offset report.',
        screen: 'reports',
        placeholder: true,
      },
    ],
  },
  {
    slug: 'act-report',
    word: 'Report',
    label: 'The report',
    summary: 'Everything you entered on site becomes the notes, the report and the map.',
    chapters: [
      {
        slug: 'reports',
        label: 'Reports',
        title: 'From notes\nto PDF.',
        copy: 'Review the locations, names, requested times and media inventory you captured on site. Generate the case report from those entries.',
        short: 'Review the details from your visit, then generate the case report as a PDF.',
        alt: 'Case completion details with options to preview the exported PDF.',
      },
      {
        slug: 'point-form',
        label: 'Point-form notes',
        title: 'Notes that\nwrite up.',
        copy: 'The same entries produce point-form notes for your notebook and the formal report. Read both before you send them.',
        short: 'One set of entries, two documents.',
        alt: 'Point-form notes built from the visit entries.',
        screen: 'notes',
        placeholder: true,
      },
      {
        slug: 'map',
        label: 'Case map',
        title: 'Every site.\nOne map.',
        copy: 'See which locations are still open. Tap a pin for the address, contacts and notes from that visit.',
        short: 'Tap a pin for the address, contacts and notes from that visit.',
        alt: 'The case map showing pins for multiple locations.',
      },
      {
        slug: 'media-inventory',
        label: 'Media inventory',
        title: 'Count what\nyou took.',
        copy: 'Every photo, video and audio file is listed by location with its name and date, ready for the report.',
        short: 'Every file listed by location, name and date.',
        alt: 'The media inventory for a location.',
        screen: 'evidence-capture',
        placeholder: true,
      },
      {
        slug: 'follow-up',
        label: 'Follow-up',
        title: 'Call from\nthe map.',
        copy: 'Need to arrange a return visit? Call or email the site contact or the requesting investigator from the pin.',
        short: 'Call or email a contact straight from the map.',
        alt: 'Contact actions on a map pin.',
        screen: 'map',
        placeholder: true,
      },
    ],
  },
  {
    slug: 'act-handover',
    word: 'Handover',
    label: 'The handover',
    summary: 'Package the case, protect it and hand it over. Nothing leaves the phone until you say so.',
    chapters: [
      {
        slug: 'secure-export',
        label: 'Encrypted export',
        title: 'One secure\nhandoff.',
        copy: 'Choose a single location or the whole case. Package the reports and media together in a password-protected archive.',
        short: 'Send one site or the whole case in a password-protected archive.',
        alt: 'Export options for building an encrypted case archive.',
      },
      {
        slug: 'on-device',
        label: 'Security & privacy',
        title: 'On your\nphone.',
        copy: 'DVREN keeps your case data in an encrypted database on your phone. Use Face ID to control access.',
        short: 'Your cases stay encrypted on your phone. Control access with Face ID.',
        alt: 'The DVREN biometric lock screen.',
      },
      {
        slug: 'export-lock',
        label: 'Export lock',
        title: 'Face ID\nto send.',
        copy: 'Require Face ID before a case can be exported, and choose whether the device passcode is allowed as a fallback.',
        short: 'Require Face ID before anything is exported.',
        alt: 'Security settings for app lock and protected exports.',
        screen: 'security',
        placeholder: true,
      },
      {
        slug: 'settings',
        label: 'Settings',
        title: 'Your unit.\nYour forms.',
        copy: 'Set your defaults for capture, location and time checks. Choose the fields your team needs on a typical visit.',
        short: 'Choose defaults for capture and time checks, then tailor the form fields.',
        alt: 'Field settings for customizing the notes wizard.',
      },
      {
        slug: 'form-fields',
        label: 'Form fields',
        title: 'Ask only\nwhat matters.',
        copy: 'Keep routine questions in the wizard and hide the optional fields you rarely use. Required fields stay visible.',
        short: 'Hide rarely used questions. Required fields stay.',
        alt: 'The form used to gather case details in DVREN.',
        screen: 'site',
        placeholder: true,
      },
    ],
  },
]

/**
 * The full catalog, or only the entries with final copy. The short form is how
 * the page is checked at today's feature count (`/?features=final`).
 */
export function getActs(only: 'all' | 'final' = 'all'): Act[] {
  if (only === 'all') return acts
  return acts
    .map(act => ({ ...act, chapters: act.chapters.filter(chapter => !chapter.placeholder) }))
    .filter(act => act.chapters.length)
}

export const allChapters = (list: Act[] = acts) => list.flatMap(act => act.chapters)
export const pad = (value: number) => String(value).padStart(2, '0')
export const screenPath = (chapter: Chapter) => '/showcase/screens/' + (chapter.screen ?? chapter.slug) + '.webp'
