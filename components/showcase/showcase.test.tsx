import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Showcase from './Showcase'
import { allChapters, getActs } from './catalog'

vi.mock('next/dynamic', () => ({ default: () => () => null }))

/** jsdom has no layout and no WebGL: this is the reduced-motion page, which is also the server render. */
function mount(props: Parameters<typeof Showcase>[0] = {}) {
  return render(<Showcase {...props} />)
}

describe('the page as a document', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true }
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false }
    Element.prototype.scrollIntoView ??= () => {}
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('puts every act and chapter in the page, in order, each reachable by its anchor', () => {
    const { container } = mount()
    const acts = getActs()
    const ids = ['start', ...acts.flatMap(act => [act.slug, ...act.chapters.map(chapter => chapter.slug)]), 'try-dvren']
    expect(Array.from(container.querySelectorAll('[data-stop]')).map(el => el.id)).toEqual(ids)
    expect(container.querySelector('#features')).not.toBeNull()
    expect(container.querySelectorAll('article h2')).toHaveLength(allChapters().length)
  })

  it('renders the eleven features the site already had from the same code', () => {
    const { container } = mount({ only: 'final' })
    expect(container.querySelectorAll('article h2')).toHaveLength(11)
    expect(container.querySelector('main')).toHaveAttribute('data-count', '11')
  })

  it('shows visitors nothing internal from the catalog: no routes, no shot lists, no evidence paths', () => {
    const { container } = mount()
    expect(container.textContent).not.toMatch(/\(tabs\)|\(form\)|\.tsx|src\//)
    expect(container.querySelectorAll('.pb-pending ol')).toHaveLength(0)
  })

  it('has no clock readout in the hero', () => {
    const { container } = mount()
    expect(container.querySelector('.pb-hero')!.textContent).not.toMatch(/\d{1,2}:\d{2}/)
  })

  it('shows the walkthrough on landing and asks for no clip it was not given', () => {
    const { container } = mount({ clips: { notes: '/showcase/samples/notes.mp4' }, walkthrough: '/showcase/samples/walkthrough.mp4' })
    const sources = Array.from(container.querySelectorAll('video')).map(video => video.getAttribute('src'))
    expect(sources).toContain('/showcase/samples/walkthrough.mp4')
    expect(sources.every(src => src === '/showcase/samples/walkthrough.mp4' || src === '/showcase/samples/notes.mp4')).toBe(true)
    for (const video of Array.from(container.querySelectorAll('video'))) {
      expect(video.muted).toBe(true)
      expect(video).toHaveAttribute('playsinline')
    }
  })

  it('falls back to posters when there is no walkthrough clip', () => {
    const { container } = mount()
    expect(container.querySelectorAll('video')).toHaveLength(0)
    expect(container.querySelector('.pb-walk img')).not.toBeNull()
  })

  it('opens an index of every chapter and closes it again', () => {
    mount()
    const dialog = screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement
    expect(dialog.open).toBe(false)
    fireEvent.click(screen.getAllByRole('button', { name: 'Index' })[0])
    expect(dialog.open).toBe(true)
    expect(within(dialog).getAllByRole('listitem', { hidden: true })).toHaveLength(allChapters().length)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close', hidden: true }))
    expect(dialog.open).toBe(false)
  })

  it('keeps the routes the rest of the site depends on', () => {
    const { container } = mount()
    const hrefs = Array.from(container.querySelectorAll('a')).map(a => a.getAttribute('href'))
    for (const route of ['/demo', '/beta', '/roadmap', '/privacy', '/features']) expect(hrefs).toContain(route)
  })
})
