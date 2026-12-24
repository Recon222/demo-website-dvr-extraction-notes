import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { allChapters, getActs, screenPath } from './catalog'
import { findRecordings } from './recordings'

describe('screen recordings', () => {
  it('asks for no video on a checkout with no clips', () => {
    expect(findRecordings(() => false)).toEqual({ clips: {}, walkthrough: undefined, poster: undefined })
  })

  it('prefers a dedicated capture over the bundled sample', () => {
    const files = ['showcase/screens/notes.mp4', 'showcase/samples/notes.mp4', 'showcase/samples/map.mp4']
    expect(findRecordings(file => files.includes(file)).clips).toEqual({
      notes: '/showcase/screens/notes.mp4', map: '/showcase/samples/map.mp4',
    })
  })

  it('finds the hero walkthrough and its poster the same way', () => {
    const files = ['showcase/samples/walkthrough.mp4', 'showcase/screens/walkthrough.webp', 'showcase/samples/walkthrough.webp']
    expect(findRecordings(file => files.includes(file))).toMatchObject({
      walkthrough: '/showcase/samples/walkthrough.mp4', poster: '/showcase/screens/walkthrough.webp',
    })
  })
})

describe('the catalog', () => {
  it('marks a chapter as captured exactly when its poster is on disk', () => {
    for (const chapter of allChapters()) expect(existsSync('public' + screenPath(chapter)), chapter.slug).toBe(chapter.captured)
  })

  it('carries a shot list for every chapter, for the ones still to be recorded', () => {
    for (const chapter of allChapters()) expect(chapter.shots.length, chapter.slug).toBeGreaterThan(0)
  })

  it('gives every chapter a unique slug and a two-line title', () => {
    const chapters = allChapters()
    expect(new Set(chapters.map(chapter => chapter.slug)).size).toBe(chapters.length)
    for (const chapter of chapters) expect(chapter.title.split('\n'), chapter.slug).toHaveLength(2)
  })

  it('keeps only the features the site already had in the short view, and no empty act', () => {
    const final = getActs('final')
    expect(allChapters(final)).toHaveLength(11)
    expect(final.every(act => act.chapters.length > 0)).toBe(true)
  })

  it('is the shared catalog, unchanged', () => {
    const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
    expect(read('components/showcase/feature-catalog.json')).toEqual(read('docs/concepts/v2/feature-catalog.json'))
  })
})
