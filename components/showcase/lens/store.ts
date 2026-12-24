import type { LensState } from '../timeline'

/**
 * The one channel between the scroll and the 3D scene. The stage writes the
 * lens state here on every scroll update and asks for a frame; the scene reads
 * it when it draws. Nothing here is React state, so scrolling never re-renders.
 */
export const lens = {
  state: { built: 0, dock: 0, dial: 0, whole: 0, swing: 0, from: 'hero', to: 'hero', mix: 0 } as LensState,
  acts: 1,
  /** The phone's box in stage pixels: the image plane is anchored to it. */
  phone: { x: 0, y: 0, width: 1, height: 1 },
  narrow: false,
  /** 0 to 1 over the opening beat, as the lens takes itself apart. */
  intro: 0,
  /** Where the pointer is over the stage, -1 to 1 on each axis. The lens leans a little toward it. */
  pointer: { x: 0, y: 0 },
  /** Set by the scene while it is mounted. */
  invalidate: () => {},
  info: (): Record<string, number> | null => null,
}

export function drawLens(state: LensState) {
  lens.state = state
  lens.invalidate()
}
