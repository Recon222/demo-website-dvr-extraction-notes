import { describe, expect, it } from 'vitest'
import manifest from '@/public/showcase/lens/parts.json'
import type { LensState } from '../timeline'
import { dealParts, partPoses, rigAt, DESKTOP, type Part } from './pose'

const parts = manifest.parts as Part[]
const at = (built: number, extra: Partial<LensState> = {}): LensState =>
  ({ built, dock: 1, dial: 0, whole: 0, swing: 0, from: 'chapter', to: 'chapter', mix: 0, ...extra })

describe('dealing the parts to the acts', () => {
  it('gives every part to exactly one act, whatever the number of acts', () => {
    for (const acts of [1, 2, 5, 7, 40]) {
      const dealt = dealParts(parts, acts)
      expect(dealt.flat().map(part => part.name).sort()).toEqual(parts.map(part => part.name).sort())
      expect(dealt.every(group => group.length > 0)).toBe(true)
      expect(dealt.length).toBe(Math.min(acts, parts.length))
    }
  })

  it('starts with the sensor board, the part the phone stands in for', () => {
    expect(dealParts(parts, 5)[0][0].name).toBe('sensor_board')
  })
})

describe('where the parts sit', () => {
  it('has every part home when the camera is built, and none before the tour', () => {
    for (const pose of partPoses(parts, 5, at(5), 1)) {
      expect(pose.offset).toBeCloseTo(0)
      expect(pose.seated).toBe(1)
    }
    expect(partPoses(parts, 5, at(0), 1).every(pose => pose.seated === 0)).toBe(true)
  })

  it('lays the parts out in order along the axis, in front of the image plane and behind it', () => {
    const poses = new Map(partPoses(parts, 5, at(0), 1).map(pose => [pose.name, pose.offset]))
    const front = parts.filter(part => part.side !== 'rear').sort((a, b) => b.order - a.order)
    front.reduce((previous, part) => {
      expect(poses.get(part.name)!).toBeGreaterThanOrEqual(previous)
      return poses.get(part.name)!
    }, 0)
    for (const part of parts.filter(p => p.side === 'rear')) expect(poses.get(part.name)!).toBeLessThan(0)
  })

  it('closes up as acts are built, and never opens again', () => {
    const reach = (built: number) => partPoses(parts, 5, at(built), 1).reduce((sum, pose) => sum + Math.abs(pose.offset), 0)
    let previous = Infinity
    for (let built = 0; built <= 5; built += 0.1) {
      expect(reach(built)).toBeLessThanOrEqual(previous + 1e-9)
      previous = reach(built)
    }
  })

  it('stays assembled through the opening beat until the intro releases it', () => {
    expect(partPoses(parts, 5, at(0), 1, 0).every(pose => pose.offset === 0)).toBe(true)
  })

  it('turns the zoom and focus rings opposite ways as stops go by', () => {
    const turn = (name: string) => partPoses(parts, 5, at(5, { dial: 6 }), 1).find(pose => pose.name === name)!.turn
    expect(turn('zoom_barrel')).toBeGreaterThan(0)
    expect(turn('focus_barrel')).toBeCloseTo(-turn('zoom_barrel'))
  })
})

describe('holding the camera in the frame', () => {
  it('is end-on to the phone in a chapter and on the landing diagonal at both ends', () => {
    expect(rigAt(DESKTOP, at(1)).lean).toBe(90)
    const landing = rigAt(DESKTOP, at(0, { from: 'hero', to: 'hero' }))
    const closing = rigAt(DESKTOP, at(5, { from: 'close', to: 'close' }))
    expect(landing.fall).toBe(closing.fall)
    expect(closing.spread).toBe(0)
  })

  it('tips off the phone axis in the middle of a transit between chapters, and not at rest', () => {
    expect(rigAt(DESKTOP, at(1, { swing: 1 })).lean).toBeLessThan(90)
    expect(rigAt(DESKTOP, at(1, { swing: 0 })).lean).toBe(90)
  })

  it('moves evenly between two kinds of stop', () => {
    const mid = rigAt(DESKTOP, at(1, { from: 'act', to: 'chapter', mix: 0.5 }))
    expect(mid.lean).toBeCloseTo((DESKTOP.act.lean + DESKTOP.chapter.lean) / 2)
  })
})
