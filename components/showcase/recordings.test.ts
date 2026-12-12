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
})
