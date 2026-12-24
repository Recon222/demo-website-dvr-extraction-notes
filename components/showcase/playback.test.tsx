import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { Narration, narrated } from './Narration'
import { Phone, type Screen } from './Phone'
import { buildGroups } from './catalog'
import scripts from './narration.json'
import waves from './waveforms.json'

const screen = (key: string, clip = true): Screen => ({ key, poster: '/' + key + '.webp', alt: key + ' screen', clip: clip ? '/' + key + '.mp4' : undefined })
const layer = (container: HTMLElement, key: string) => container.querySelector<HTMLElement>('[data-screen="' + key + '"]')

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('phone screen stack', () => {
  it('plays the clip in view and holds the next one decoded but paused', () => {
    const { container } = render(<Phone pinned current={screen('walkthrough')} next={screen('notes')} />)
    expect(layer(container, 'walkthrough')).toHaveAttribute('data-role', 'current')
    expect(layer(container, 'notes')).toHaveAttribute('data-role', 'next')
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)
    const [current, next] = [layer(container, 'walkthrough')!, layer(container, 'notes')!].map(node => node.querySelector('video')!)
    expect(current).toHaveAttribute('preload', 'auto')
    expect(next).toHaveAttribute('preload', 'metadata')
    expect(current.muted && current.loop && current.playsInline).toBe(true)
    expect(container.querySelectorAll('video')).toHaveLength(2)
  })

  it('crosses to the next clip without a cut and without replacing its decoder', () => {
    const { container, rerender } = render(<Phone pinned current={screen('walkthrough')} next={screen('notes')} />)
    const decoded = layer(container, 'notes')!.querySelector('video')
    rerender(<Phone pinned current={screen('notes')} next={screen('map')} />)
    // The outgoing clip stays opaque underneath while the new one fades in over it.
    expect(layer(container, 'walkthrough')).toHaveAttribute('data-role', 'previous')
    expect(layer(container, 'notes')).toHaveAttribute('data-role', 'current')
    expect(layer(container, 'notes')!.querySelector('video')).toBe(decoded)
    act(() => vi.advanceTimersByTime(600))
    expect(layer(container, 'walkthrough')).toBeNull()
    expect(container.querySelectorAll('video')).toHaveLength(2)
  })

  it('falls back to the poster when a clip is missing or will not play', () => {
    const { container } = render(<Phone pinned current={screen('reports', false)} next={screen('notes')} />)
    expect(layer(container, 'reports')!.querySelector('video')).toBeNull()
    expect(layer(container, 'reports')!.querySelector('img')).toHaveAttribute('alt', 'reports screen')
    fireEvent.error(layer(container, 'notes')!.querySelector('video')!)
    expect(layer(container, 'notes')!.querySelector('video')).toBeNull()
    expect(layer(container, 'notes')!.querySelector('img')).toBeInTheDocument()
  })

  it('shows a named empty screen, not a borrowed still, for a feature with no capture', () => {
    const { container } = render(<Phone pinned current={{ key: 'dashboard', alt: 'Dashboard: screen recording to come.', number: '01', label: 'Dashboard' }} />)
    const empty = layer(container, 'dashboard')!.querySelector('.vf-empty')!
    expect(empty).toHaveAccessibleName('Dashboard: screen recording to come.')
    expect(empty).toHaveTextContent('01')
    expect(empty).toHaveTextContent('Dashboard')
    expect(layer(container, 'dashboard')!.querySelector('img')).toBeNull()
  })

  it('keeps the poster up until the clip has a frame to show', () => {
    const { container } = render(<Phone pinned current={screen('notes')} />)
    const video = container.querySelector('video')!
    expect(video).toHaveAttribute('data-started', 'false')
    fireEvent.playing(video)
    expect(video).toHaveAttribute('data-started', 'true')
  })

  it('enlarges the same handset in place, so the clip keeps its decoder and position', () => {
    const onZoom = vi.fn()
    const { container, rerender, getByRole } = render(<Phone pinned current={screen('notes')} onZoom={onZoom} />)
    const video = container.querySelector('video')
    fireEvent.click(getByRole('button', { name: 'Enlarge the phone screen' }))
    expect(onZoom).toHaveBeenCalledWith(true)
    rerender(<Phone pinned current={screen('notes')} zoomed onZoom={onZoom} />)
    expect(container.querySelector('video')).toBe(video)
    expect(getByRole('button', { name: 'Return the phone to its place' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('marks each step of the tour so the screen can take its focus breath', () => {
    const { container, rerender } = render(<Phone pinned current={screen('notes')} beat={4} />)
    expect(container.querySelector('[data-phone]')).toHaveAttribute('data-beat', '0')
    rerender(<Phone pinned current={screen('map')} beat={5} />)
    expect(container.querySelector('[data-phone]')).toHaveAttribute('data-beat', '1')
  })

  it('never autoplays in the static page and offers native controls instead', () => {
    const { container } = render(<Phone current={screen('notes')} />)
    act(() => vi.advanceTimersByTime(800))
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(container.querySelector('video')).toHaveAttribute('controls')
    expect(container.querySelector('video')).toHaveAttribute('preload', 'none')
  })
})

describe('narration', () => {
  it('has a recording and a waveform for every script, and nothing about the scrapped clock', () => {
    for (const slug of Object.keys(scripts)) {
      expect((waves as Record<string, number[]>)[slug]).toHaveLength(51)
      expect(existsSync('public/showcase/audio/' + slug + '.mp3'), slug).toBe(true)
    }
    expect(Object.keys(scripts)).not.toContain('calibration')
    expect(Object.keys(scripts)).not.toContain('start')
  })

  it('narrates only features that are in the catalog, or the close', () => {
    const slugs = buildGroups().flatMap(group => group.features).map(feature => feature.slug)
    for (const slug of Object.keys(scripts)) expect([...slugs, 'try-dvren'], slug).toContain(slug)
    expect(narrated('notes')).toBe(true)
    expect(narrated('dashboard')).toBe(false)
  })

  it('shows no control on a stop without a recording', () => {
    const { container, rerender } = render(<Narration slug="dashboard" />)
    expect(container.querySelector('.vf-audio')).toHaveAttribute('hidden')
    rerender(<Narration slug="notes" />)
    expect(container.querySelector('.vf-audio')).not.toHaveAttribute('hidden')
  })

  it('leaves sound off until the visitor asks', () => {
    const { container } = render(<Narration slug="notes" />)
    act(() => vi.advanceTimersByTime(800))
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(container.querySelector('audio')).not.toHaveAttribute('src')
  })

  it('skips the stops passed in a fling and honours pause across later scrolls', async () => {
    const { container, rerender, getByRole } = render(<Narration slug="notes" />)
    const audio = container.querySelector('audio')!
    await act(async () => { fireEvent.click(getByRole('button', { name: /Listen/ })) })
    expect(audio.src).toMatch(/notes\.mp3$/)
    rerender(<Narration slug="location" />)
    act(() => vi.advanceTimersByTime(125))
    rerender(<Narration slug="map" />)
    act(() => vi.advanceTimersByTime(165))
    expect(audio.src).toMatch(/notes\.mp3$/)
    await act(async () => { vi.advanceTimersByTime(200) })
    expect(audio.src).toMatch(/map\.mp3$/)
    fireEvent.click(getByRole('button', { name: 'Pause narration' }))
    rerender(<Narration slug="notes" />)
    act(() => vi.advanceTimersByTime(500))
    expect(audio.src).toMatch(/map\.mp3$/)
  })

  it('stays armed across a stop with no recording and resumes on the next that has one', async () => {
    const { container, rerender, getByRole } = render(<Narration slug="notes" />)
    const audio = container.querySelector('audio')!
    await act(async () => { fireEvent.click(getByRole('button', { name: /Listen/ })) })
    rerender(<Narration slug="group-report-export" />)
    await act(async () => { vi.advanceTimersByTime(400) })
    expect(audio.src).toMatch(/notes\.mp3$/)
    rerender(<Narration slug="reports" />)
    await act(async () => { vi.advanceTimersByTime(400) })
    expect(audio.src).toMatch(/reports\.mp3$/)
  })
})
