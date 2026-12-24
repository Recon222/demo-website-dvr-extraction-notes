/**
 * Dimensions of the lens model in its own units (1.0 = radius of the focus ring, about
 * 20 mm on the real part). +Z runs out of the front element, the origin is the centre
 * of the iris plane. Mirrors the layout constants in tools/lens/build_lens.py; change
 * them together.
 */
export const LENS_SPEC = {
  /** Rear end of the CS thread: the rearmost point of the lens body. */
  zThreadEnd: -1.4,
  /** Chromed seating shoulder the thread ends at (the CS flange face). */
  zFlange: -1.165,
  /** Rear element: rear vertex (convex towards the sensor) and front vertex. */
  zRearElement: [-1.33, -1.15],
  zIris: 0,
  /** Inner groups, [front vertex, rear vertex]. */
  zInner2: [0.27, 0.215],
  zInner1: [0.705, 0.575],
  /** Front dome: front vertex and rear vertex. */
  zFrontElement: [1.4, 1.29],
  /** Flat printed name ring. */
  zNameRing: 1.478,
  /** Front rim of the barrel: the frontmost point. */
  zFrontRim: 1.5,

  /** Clear-aperture radii along the path a camera can dolly through. */
  clearRear: 0.33,
  clearIrisHousing: 0.3,
  /** Diamond half-diagonal at iris = 0 (hidden behind the housing) and iris = 1. */
  irisHalfDiagonalOpen: 0.435,
  irisHalfDiagonalClosed: 0.05,
  clearInner2: 0.316,
  clearInner1: 0.345,
  clearFront: 0.405,

  nameRing: { inner: 0.66, outer: 0.915 },
  barrelRadius: 0.905,
  frontRimRadius: 0.958,
  threadRadius: 0.637,
  flangeRadius: 0.76,

  focusRing: { z: [0.795, 1.225], radius: 1.0, bodyRadius: 0.975, screwAngle: (74 * Math.PI) / 180, screwZ: 0.862 },
  zoomRing: { z: [0.135, 0.525], radius: 0.965, bodyRadius: 0.94, screwAngle: (106 * Math.PI) / 180, screwZ: 0.458 },
  /** Static band between the two rings (index line at 90 degrees, spec print at 138). */
  midBand: { z: [0.542, 0.778], radius: 0.905 },
  /** Thumbscrew: knurled head radius, and how far its top stands off the ring. */
  thumbscrew: { headRadius: 0.09, height: 0.298 },
  /** Auto-iris pod: centre angle round the axis, z range, outermost radius. */
  pod: { angle: (203 * Math.PI) / 180, z: [-0.81, -0.07], radius: 1.29 },
} as const
