import { describe, expect, it } from 'vitest'
import { findRecordings } from './recordings'

describe('marketing screen recordings', () => {
  it('renders the stills without video requests on a clean checkout', () => {
    expect(findRecordings(() => false)).toEqual({})
  })
  it('picks a real recording even if the first row is still missing', () => {
    expect(findRecordings(file => file === 'demos/time-calibration/sync.mp4')).toEqual({
      'time-calibration': '/demos/time-calibration/sync.mp4',
    })
  })
  it('prefers a dedicated clip over the feature catalog and supports privacy', () => {
    const files = ['showcase/screens/map.mp4', 'demos/map/map.mp4', 'showcase/screens/on-device.mp4']
    expect(findRecordings(file => files.includes(file))).toEqual({
      map: '/showcase/screens/map.mp4', 'on-device': '/showcase/screens/on-device.mp4',
    })
  })
  it('falls back to the bundled examples only when no owner clip exists', () => {
    const files = ['showcase/samples/notes.mp4', 'showcase/samples/time-calibration.mp4', 'demos/time-calibration/sync.mp4']
    expect(findRecordings(file => files.includes(file))).toEqual({
      notes: '/showcase/samples/notes.mp4',
      'time-calibration': '/demos/time-calibration/sync.mp4',
    })
  })
  it('finds a clip for a feature that exists only in the homepage catalog', () => {
    expect(findRecordings(file => file === 'showcase/screens/dashboard.mp4')).toEqual({
      dashboard: '/showcase/screens/dashboard.mp4',
    })
  })
  it('finds the landing walkthrough, which has no catalog entry', () => {
    expect(findRecordings(file => file === 'showcase/screens/walkthrough.mp4')).toEqual({
      walkthrough: '/showcase/screens/walkthrough.mp4',
    })
  })
})
