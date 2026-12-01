/**
 * PROTOTYPE (prototype/scroll-phone) — throwaway. Answers one question: does a single
 * pinned 3D phone, playing each feature's recording as its copy lands, make the
 * marketing site work as ONE long scroll?
 *
 * This file flattens the feature catalog into the scroll's "beats". A beat is one
 * block of copy that takes focus; each beat names the clip the phone plays while it
 * holds focus. Server-safe (no client APIs): `app/prototype/page.tsx` builds the
 * story and hands it to the client as plain data.
 */
import type { Feature, FeatureTip } from '@/lib/content/types'

export interface Clip {
  src: string
  poster?: string
  /** True when this is generated filler, not one of the owner's screen recordings. */
  standIn: boolean
}

export type BeatKind = 'hero' | 'feature' | 'row' | 'outro'

export interface Beat {
  /** DOM id of the block that owns this beat. */
  id: string
  kind: BeatKind
  /** Index into `StoryData.features`; -1 for the hero, features.length for the outro. */
  feature: number
  /** Index into `StoryData.clips`. */
  clip: number
  /** Two lines for the on-screen channel tag shown during a clip change. */
  osd: readonly [string, string]
}

export interface StoryRow {
  beat: number
  kicker?: string
  heading: string
  body: string
  chips: readonly string[]
  recLabel?: string
}

export interface StoryFeature {
  slug: string
  number: string
  navLabel: string
  title: string
  painLine: string
  tip?: FeatureTip
  beat: number
  rows: readonly StoryRow[]
  diagram?: { src: string; caption: string; heading?: string }
}

export interface StoryData {
  clips: readonly Clip[]
  beats: readonly Beat[]
  features: readonly StoryFeature[]
  outroBeat: number
}

/** Stand-in clip names per feature, in row order. Adjacent entries always differ so
 *  every recording change is visible as a channel switch. */
const STAND_INS: Record<string, readonly string[]> = {
  'cases-locations': ['cases', 'capture'],
  import: ['import', 'cases'],
  notes: ['capture'],
  location: ['location', 'cases'],
  'time-calibration': ['cameras', 'import'],
  'evidence-capture': ['capture', 'cases'],
  reports: ['import', 'cameras'],
  map: ['location', 'cases'],
  'secure-export': ['import', 'capture'],
  settings: ['cases'],
  'on-device': ['cameras'],
}

const standInSrc = (name: string) => `/prototype/clips/${name}.mp4`
const standInPoster = (name: string) => `/prototype/clips/${name}.jpg`

/** `exists` reports whether a /public-relative path is on disk (real recordings and
 *  diagrams are produced separately, so most are not there yet). */
export function buildStory(
  features: readonly Feature[],
  exists: (publicPath: string) => boolean,
): StoryData {
  const clips: Clip[] = []
  const clipIndex = new Map<string, number>()
  const addClip = (clip: Clip): number => {
    const found = clipIndex.get(clip.src)
    if (found !== undefined) return found
    clips.push(clip)
    clipIndex.set(clip.src, clips.length - 1)
    return clips.length - 1
  }

  const heroClip = exists('demos/home/walkthrough.mp4')
    ? addClip({ src: '/demos/home/walkthrough.mp4', poster: '/demos/home/walkthrough.webp', standIn: false })
    : addClip({ src: standInSrc('hero'), poster: standInPoster('hero'), standIn: true })

  const beats: Beat[] = [
    { id: 'top', kind: 'hero', feature: -1, clip: heroClip, osd: ['CH 00', 'WALKTHROUGH'] },
  ]

  const storyFeatures = features.map((feature, featureIndex): StoryFeature => {
    const number = String(featureIndex + 1).padStart(2, '0')
    const standIns = STAND_INS[feature.slug] ?? ['cases']
    // Rows whose copy is still scaffolding stay off the scroll.
    const rows = feature.rows.filter((row) => !row.heading.toLowerCase().startsWith('section pending'))

    let mediaSlot = 0
    const clipForNextMedia = (media: string | undefined): number => {
      if (media && exists(media)) return addClip({ src: `/${media}`, standIn: false })
      const name = standIns[mediaSlot % standIns.length]
      return addClip({ src: standInSrc(name), poster: standInPoster(name), standIn: true })
    }

    // The feature heading plays the first recording, so the phone changes the moment
    // the feature lands; the first row with media then carries on with the same clip.
    const firstMediaRow = rows.find((row) => row.media) ?? feature.rows.find((row) => row.media)
    let current = clipForNextMedia(firstMediaRow?.media)
    const channel = `CH ${number}`

    const headBeat = beats.length
    beats.push({
      id: feature.slug,
      kind: 'feature',
      feature: featureIndex,
      clip: current,
      osd: [channel, feature.navLabel.toUpperCase()],
    })

    let seenMedia = false
    const storyRows = rows.map((row, rowIndex): StoryRow => {
      if (row.media) {
        if (seenMedia) {
          mediaSlot += 1
          current = clipForNextMedia(row.media)
        }
        seenMedia = true
      }
      const beat = beats.length
      beats.push({
        id: `${feature.slug}-${rowIndex + 1}`,
        kind: 'row',
        feature: featureIndex,
        clip: current,
        osd: [channel, row.recLabel ?? feature.navLabel.toUpperCase()],
      })
      return {
        beat,
        kicker: row.kicker,
        heading: row.heading,
        body: row.body,
        chips: row.chips ?? [],
        recLabel: row.media ? row.recLabel : undefined,
      }
    })

    return {
      slug: feature.slug,
      number,
      navLabel: feature.navLabel,
      title: feature.title,
      painLine: feature.painLine,
      tip: feature.tip,
      beat: headBeat,
      rows: storyRows,
      diagram:
        feature.diagram && exists(feature.diagram.src)
          ? { src: `/${feature.diagram.src}`, caption: feature.diagram.caption, heading: feature.diagram.heading }
          : undefined,
    }
  })

  const outroBeat = beats.length
  beats.push({ id: 'beta', kind: 'outro', feature: features.length, clip: heroClip, osd: ['CH 00', 'WALKTHROUGH'] })

  return { clips, beats, features: storyFeatures, outroBeat }
}
