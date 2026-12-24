import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { FeatureRecording, RecordingProvider } from './FeatureRecording'
import { Narration } from './Narration'
import { site } from './catalog'
import scripts from './narration.json'
import waves from './waveforms.json'

function Tour({ slug = 'notes', expanded = false, still = false }) {
  return <div className="cal">
    <RecordingProvider clips={{ notes: '/notes.mp4', map: '/map.mp4' }}>
      <div data-screen={slug}>
        <FeatureRecording slug={slug} expanded={expanded} staticView={still} />
      </div>
      <Narration slug={slug} expanded={expanded} />
    </RecordingProvider>
  </div>
}

describe('tour playback', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('narrates features only, each with a matching waveform and a file', () => {
    const slugs = site.features.map(feature => feature.slug)
    expect(Object.keys(scripts).length).toBeGreaterThan(0)
    for (const slug of Object.keys(scripts) as (keyof typeof scripts)[]) {
      expect(slugs).toContain(slug)
      expect(waves[slug]).toHaveLength(51)
      expect(existsSync('public/showcase/audio/' + slug + '.mp3')).toBe(true)
    }
  })

  it('steps aside on a stop with no narration instead of failing', async () => {
    const { container, rerender, getByRole } = render(<Tour />)
    await act(async () => { fireEvent.click(getByRole('button', { name: /Listen/ })) })
    vi.clearAllMocks()
    const unvoiced = site.features.find(feature => !(feature.slug in scripts))!.slug
    for (const slug of ['', 'group-on-scene', unvoiced]) {
      rerender(<Tour slug={slug} />)
      act(() => vi.advanceTimersByTime(600))
      expect(container.querySelector('.cal-audio')).toHaveAttribute('hidden')
    }
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(container.querySelector('audio')!.src).toMatch(/notes\.mp3$/)
    rerender(<Tour slug="map" />)
    expect(container.querySelector('.cal-audio')).not.toHaveAttribute('hidden')
  })

  it('leaves sound off until the visitor asks, and exposes manual playback in static mode', () => {
    const { container, rerender } = render(<Tour still />)
    act(() => vi.advanceTimersByTime(800))
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(container.querySelector('audio')).not.toHaveAttribute('src')
    rerender(<Tour still expanded />)
    expect(container.querySelector('video')).toHaveAttribute('controls')
    fireEvent.error(container.querySelector('video')!)
    expect(container.querySelector('video')).toBeNull()
  })

  it('keeps both media nodes, clocks and transport state during inspection', async () => {
    const { container, rerender, getByRole } = render(<Tour />)
    const video = container.querySelector('video')!
    const audio = container.querySelector('audio')!
    await act(async () => { fireEvent.click(getByRole('button', { name: /Listen/ })) })
    video.currentTime = audio.currentTime = 6.1
    vi.clearAllMocks()
    rerender(<Tour expanded />)
    expect(video.controls).toBe(true)
    fireEvent.timeUpdate(video)
    rerender(<Tour />)
    expect(container.querySelector('video')).toBe(video)
    expect(container.querySelector('audio')).toBe(audio)
    expect(video.currentTime).toBe(6.1)
    expect(audio.currentTime).toBe(6.1)
    expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled()
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })

  it('skips intermediate chapters and honours pause across later scrolls', async () => {
    const { container, rerender, getByRole } = render(<Tour />)
    const audio = container.querySelector('audio')!
    await act(async () => { fireEvent.click(getByRole('button', { name: /Listen/ })) })
    rerender(<Tour slug="location" />)
    act(() => vi.advanceTimersByTime(125))
    rerender(<Tour slug="map" />)
    act(() => vi.advanceTimersByTime(165))
    expect(audio.src).toMatch(/notes\.mp3$/)
    await act(async () => { vi.advanceTimersByTime(200) })
    expect(audio.src).toMatch(/map\.mp3$/)
    fireEvent.click(getByRole('button', { name: 'Pause narration' }))
    rerender(<Tour slug="notes" />)
    act(() => vi.advanceTimersByTime(500))
    expect(audio.src).toMatch(/map\.mp3$/)
  })
})
