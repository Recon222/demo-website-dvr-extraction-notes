/** Short cover lines for the spreads. The second line prints in vermilion. */
export const chapters = [
  {
    slug: 'cases-locations',
    label: 'Cases & locations',
    lines: ['One case.', 'Many sites.'],
    deck: 'Start with the occurrence number. Add an address for each stop and keep its photos, notes and reports together.',
    detail: 'Going back to the same address? Duplicate the location and choose whether to keep the original time ranges.',
    tilt: -4,
  },
  {
    slug: 'import',
    label: 'Request import',
    lines: ['Start with', 'the request.'],
    deck: 'Share a PDF or email with DVREN. Review the case number, addresses and time ranges it found before you save.',
    detail: 'DVREN reads the request on your phone. You can correct a field before it becomes part of the case.',
    tilt: 3,
  },
  {
    slug: 'notes',
    label: 'Notes wizard',
    lines: ['You verify.', 'DVREN types.'],
    deck: 'Work through the scene one field at a time. DVREN turns your answers into notes you can review on site.',
    detail: 'The same fields feed the bullet points in your notes and the formal report. Enter the details once.',
    tilt: -2,
  },
  {
    slug: 'location',
    label: 'Location & GPS',
    lines: ['Stand here.', 'Mark it.'],
    deck: 'Save the site address, then stand beneath each camera to pin its position. Give it a name you’ll recognize later.',
    detail: 'A street address gets you to the building. Separate coordinates for each camera help distinguish the loading dock from the rear door.',
    tilt: 4,
  },
  {
    slug: 'time-calibration',
    label: 'Time offset',
    lines: ['Two minutes', 'ahead.'],
    deck: 'Photograph the DVR clock and verify the reading. DVREN checks the time and adjusts the range to recover.',
    detail: 'In this example the DVR reads 16:04:43 at 16:02:43. The report includes the clock image, the time source and the two-minute difference.',
    tilt: -3,
  },
  {
    slug: 'evidence-capture',
    label: 'Media capture',
    lines: ['Shoot here.', 'Filed here.'],
    deck: 'Take photos, shoot video or record audio inside a location. Each file goes straight into that site’s folder.',
    detail: 'The location keeps photos, videos and audio in separate folders. You can find a recorder photo without searching your personal camera roll.',
    tilt: 2,
  },
  {
    slug: 'reports',
    label: 'Reports',
    lines: ['Field notes', 'to PDF.'],
    deck: 'Build the report from the details you verified. The time offset report travels with your case notes.',
    detail: 'Check the sites, requested time ranges, personnel and media inventory alongside the timestamp photo and clock sync details.',
    tilt: -4,
  },
  {
    slug: 'map',
    label: 'Case map',
    lines: ['Every site.', 'One map.'],
    deck: 'See which locations are still open. Tap a pin for the address, contacts and notes from that visit.',
    detail: 'Contact the requesting investigator or the person at the site directly from the pin. Call or email before you head to the next address.',
    tilt: -4,
  },
  {
    slug: 'secure-export',
    label: 'Encrypted export',
    lines: ['One handoff.', 'Sealed.'],
    deck: 'Package one location or the whole case. Set a password to encrypt the archive of reports and media.',
    detail: 'The archive keeps each site’s folder structure intact. You can also require Face ID before anyone starts an export.',
    tilt: 3,
  },
  {
    slug: 'settings',
    label: 'Settings',
    lines: ['Your unit.', 'Your form.'],
    deck: 'Choose the fields your team uses on scene. Save your profile so your details appear on the reports.',
    detail: 'Adjust the questions in the notes wizard for your workflow. Required fields stay visible when you change the form.',
    tilt: -2,
  },
  {
    slug: 'on-device',
    label: 'Security & privacy',
    lines: ['On your', 'device.'],
    deck: 'Your phone stores the case in an encrypted database. Use Face ID to control access and choose what you export.',
    detail: 'Request processing runs on your phone. See the privacy page for the network services DVREN uses, including time checks and map lookups.',
    tilt: 4,
  },
]

export const number = (value: number) => String(value).padStart(2, '0')
export const screenPath = (slug: string) => `/showcase/screens/${slug}.webp`
export const mapIndex = chapters.findIndex(chapter => chapter.slug === 'map')
export function stop(index: number) {
  if (index < 0) return { slug: 'cover', label: 'Cover' }
  return chapters[index] ?? { slug: 'beta', label: 'Try DVREN' }
}
