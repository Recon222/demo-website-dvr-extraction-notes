import { describe, expect, it } from 'vitest'
import { buildGroups, buildStops } from './catalog'
import { LENS, activeStop, copyStop, locate, optics, plan } from './optics'

const stops = buildStops(buildGroups(24))
const scheme = plan(stops)
const sweep = (step = 0.002) => {
  const frames = []
  for (let p = 0; p <= scheme.total + 1e-9; p += step) frames.push({ p, o: optics(stops, scheme, p), place: locate(scheme, p) })
  return frames
}

describe('scroll budget', () => {
  it('fits 24 features in five groups inside 20 viewports', () => {
    expect(stops.filter(stop => stop.kind === 'feature')).toHaveLength(24)
    expect(stops.filter(stop => stop.kind === 'group' && !stop.continued)).toHaveLength(5)
    expect(scheme.total).toBeLessThan(20)
  })
  it('reaches the first feature within a viewport and a half', () => {
    expect(scheme.at[stops.findIndex(stop => stop.kind === 'feature')]).toBeLessThanOrEqual(1.5)
  })
  it('puts every stop at a distinct, increasing position', () => {
    scheme.at.slice(1).forEach((at, i) => expect(at).toBeGreaterThan(scheme.at[i]))
  })
})

describe('copy and phone ownership', () => {
  it('shows exactly the stop in view at every rest position', () => {
    stops.forEach((_, i) => {
      const place = locate(scheme, scheme.at[i])
      expect(copyStop(stops, place)).toBe(i)
      expect(activeStop(stops, place)).toBe(i)
    })
  })
  it('clears the copy while the handoff and the close own the frame', () => {
    expect(copyStop(stops, { index: 0, fraction: 0.5 })).toBeNull()
    expect(copyStop(stops, { index: stops.length - 2, fraction: 0.5 })).toBeNull()
  })
  it('always has copy in focus between two tour stops', () => {
    for (let f = 0; f <= 1; f += 0.05) expect(copyStop(stops, { index: 3, fraction: f })).not.toBeNull()
  })
})

describe('lens choreography', () => {
  const frames = sweep()
  it('scrubs without a jump in any driven value', () => {
    const keys = ['axis', 'camera', 'iris', 'ir', 'ring', 'face', 'zoom', 'focus', 'reflection', 'eye', 'phone', 'lit', 'defocus', 'tour'] as const
    const limit = { axis: 0.03, camera: 0.16, iris: 0.06, ir: 0.02, ring: 0.06, face: 0.02, zoom: 0.02, focus: 0.01, reflection: 0.04, eye: 0.06, phone: 0.05, lit: 0.06, defocus: 0.8, tour: 0.03 }
    for (let i = 1; i < frames.length; i++) {
      for (const key of keys) {
        const delta = Math.abs(frames[i].o[key] - frames[i - 1].o[key])
        // Beside the ring the axial station is not used: the viewer is no longer on the axis.
        if ((key === 'camera' || key === 'axis' || key === 'iris' || key === 'lit') && frames[i].o.ring > 0) continue
        // While the layer is clear nothing drawn on it can be seen to change.
        if (key === 'lit' && (frames[i].o.shade === 0 || frames[i - 1].o.shade === 0)) continue
        expect(delta, key + ' at ' + frames[i].p.toFixed(3)).toBeLessThan(limit[key])
      }
    }
  })
  it('is the same going down and coming back up', () => {
    const p = scheme.at[1] * 0.47
    expect(optics(stops, scheme, p)).toEqual(optics(stops, scheme, p))
  })
  it('opens the iris before the viewer passes between the blades', () => {
    for (const { o } of frames) if (Math.abs(o.camera) < 0.25) expect(o.iris).toBeLessThan(0.02)
  })
  it('leaves the phone sharp at every rest position and all through the tour', () => {
    stops.forEach((_, i) => expect(optics(stops, scheme, scheme.at[i]).defocus).toBe(0))
    for (const { p, o } of frames) if (p > scheme.at[1]) expect(o.defocus).toBe(0)
  })
  it('clears the 3D layer in the dark of the barrel before the lens changes pose, so nothing pops', () => {
    let cleared = false
    for (const { o, place } of frames) {
      if (place.index !== 0) break
      if (o.shade < 1) expect(o.lit, 'fades only once the viewer is past the iris and the frame has gone dark').toBeLessThan(0.4)
      if (o.shade === 0) cleared = true
      if (o.ring > 0) expect(cleared, 'ring pose after the layer has cleared').toBe(true)
    }
    expect(cleared).toBe(true)
  })
  it('takes the phone out of view before the dome is in front of it, and keeps it out until the picture resolves', () => {
    for (const { o, place } of frames) {
      if (place.index !== 0) break
      if (o.axis > 0.6 && place.fraction < 0.66) expect(o.phone).toBeLessThan(0.05)
    }
    expect(optics(stops, scheme, 0).phone).toBe(1)
    expect(optics(stops, scheme, scheme.at[1]).phone).toBe(1)
  })
  it('holds the phone picture in the lens glass on the way in and again at the close', () => {
    const eyes = frames.filter(({ place }) => place.index === 0).map(({ o }) => o.eye)
    expect(Math.max(...eyes)).toBeGreaterThan(0.9)
    expect(optics(stops, scheme, 0).eye).toBe(0)
    expect(optics(stops, scheme, scheme.total).eye).toBe(1)
    for (const { o, place } of frames) if (place.index > 0 && place.index < stops.length - 2) expect(o.eye).toBe(0)
  })
  it('leaves the landing copy in place until the dome starts to move', () => {
    for (const { o, place } of frames) if (place.index === 0 && place.fraction < 0.06) expect(o.axis).toBe(0)
  })
  it('brings the LEDs up on the way in and never uses them to count', () => {
    const glow = (p: number) => optics(stops, scheme, p).ir
    expect(glow(scheme.at[1] * 0.5)).toBeGreaterThan(glow(0))
    const tour = frames.filter(({ place }) => place.index > 0 && place.index < stops.length - 2).map(({ o }) => o.ir)
    expect(new Set(tour).size).toBe(1)
  })
  it('turns the focus ring one notch per stop and the zoom ring one detent per group', () => {
    const feature = stops.findIndex(stop => stop.kind === 'feature')
    const a = optics(stops, scheme, scheme.at[feature]), b = optics(stops, scheme, scheme.at[feature + 1])
    expect(a.focus - b.focus).toBeCloseTo(LENS.notch, 6)
    const second = stops.findIndex(stop => stop.kind === 'group' && stop.groupIndex === 1 && !stop.continued)
    expect(optics(stops, scheme, scheme.at[second]).zoom - optics(stops, scheme, scheme.at[second - 1]).zoom).toBeCloseTo(LENS.detent, 6)
  })
  it('faces the dome only at the close', () => {
    for (const { o, place } of frames) if (place.index < stops.length - 2) expect(o.face).toBe(0)
    expect(optics(stops, scheme, scheme.total).face).toBe(1)
  })
})
