/**
 * PROTOTYPE — the one mutable object the DOM side and the WebGL side share. The page
 * writes scroll geometry and tween targets; the scene reads them every frame. Kept out
 * of React state on purpose: none of this should re-render anything.
 */
export const stage = {
  /** Document-Y of each beat's focus point, measured by the page on refresh. */
  centers: [] as number[],
  /** Where the focus line sits in the viewport, as a fraction of its height. */
  anchor: 0.5,
  /** Continuous beat position (2.4 = 40% of the way from beat 2 to beat 3). */
  p: 0,
  /** 0 = blueprint only, 1 = fully scanned into the solid phone. */
  reveal: 0,
  /** Blueprint line opacity. */
  wire: 0,
  /** 0..1 strength of the channel-switch static on the phone screen. */
  glitch: 0,
  /** 0..1 opacity of the on-screen channel tag. */
  osd: 0,
  /** Visitor paused the recordings (WCAG 2.2.2). */
  paused: false,
  /** Pointer position, -1..1 on both axes, for a few degrees of parallax. */
  pointerX: 0,
  pointerY: 0,
}

/** Beat position for a scroll offset: a pure function of scroll, so the phone never
 *  lags behind or drifts ahead of the page. */
export function beatPosition(scrollY: number, viewportHeight: number): number {
  const { centers, anchor } = stage
  const last = centers.length - 1
  if (last < 1) return 0
  const y = scrollY + viewportHeight * anchor
  if (y <= centers[0]) return 0
  if (y >= centers[last]) return last
  let lo = 0
  let hi = last
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (centers[mid] <= y) lo = mid
    else hi = mid
  }
  const span = centers[hi] - centers[lo]
  return span > 0 ? lo + (y - centers[lo]) / span : lo
}
