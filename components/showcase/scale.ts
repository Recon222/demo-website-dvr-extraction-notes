import { focalLength, number, type Stop } from './catalog'
import { LENS } from './optics'
import { LENS_SPEC } from './lens/lensSpec'

/**
 * Where the engraved index sits on the lens, in lens units, and how the
 * viewer stands beside it during the tour.
 */
export const SCALE = {
  /** The sleeve covers the front of the focus ring and leaves its knurl and thumbscrew showing behind. */
  z: (0.97 + 1.47) / 2,
  width: 1.47 - 0.97,
  radius: LENS_SPEC.focusRing.radius + 0.006,
  /** Where the small inverted picture hangs: just inside the rear element. */
  rear: LENS_SPEC.zRearElement[1] + 0.04,
  aperture: LENS_SPEC.clearRear,
  /** How far round the barrel the viewer looks from, above the horizon. */
  elevation: 0.8,
  /** Lens roll in the tour pose, and the sleeve angle that puts stop 1 under the index. */
  roll: -0.7,
  index: Math.PI * 1.5 - 0.8 + 0.7 + 0.03,
  /** Which way the sleeve turns as the tour advances. */
  turn: -1,
}

const AROUND = 4096
const ALONG = 256

/**
 * Paints the sleeve: one row per stop round the circumference, a notch
 * apart. Features carry their number and name, groups their name and focal
 * length in orange. The canvas wraps once round the barrel, so rows run
 * across it and each legend is set along the axis.
 */
export function drawScale(canvas: HTMLCanvasElement, stops: Stop[]) {
  canvas.width = AROUND
  canvas.height = ALONG
  const context = canvas.getContext('2d')!
  context.fillStyle = '#0c0c0e'
  context.fillRect(0, 0, AROUND, ALONG)
  const row = AROUND * LENS.notch / (Math.PI * 2)
  const groups = stops.filter(stop => stop.kind === 'group' && !stop.continued).length
  context.textBaseline = 'middle'
  context.font = '400 ' + Math.round(row * 0.3) + 'px M, ui-monospace, monospace'
  context.letterSpacing = '0.5px'
  stops.forEach((stop, i) => {
    if (stop.kind === 'hero' || stop.kind === 'close') return
    const group = stop.kind === 'group'
    context.save()
    // Rows run down the screen and legends read left to right along the barrel.
    context.translate(i * row, ALONG)
    context.rotate(-Math.PI / 2)
    context.fillStyle = group ? '#ff812f' : '#f1f1f2'
    context.fillRect(7, -1, group ? 26 : 14, 2)
    context.fillRect(7, row / 2 - 0.5, 6, 1)
    const text = group
      ? stop.continued ? stop.group.label.toUpperCase() + '  CONT.' : stop.group.label.toUpperCase() + '  ' + focalLength(stop.groupIndex, groups) + ' MM'
      : number(stop.number) + '  ' + stop.feature.label.toUpperCase()
    context.fillText(text, group ? 41 : 29, 1, ALONG - (group ? 47 : 35))
    context.restore()
  })
}
