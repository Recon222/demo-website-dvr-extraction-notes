/**
 * Dimensions of the dome camera, in THE LENS FRAME (origin at the lens's iris plane, +Z
 * out of its front element, 1.0 = focus-ring radius, about 20 mm). Mirrors the layout
 * constants in tools/lens/build_dome.py; change them together.
 *
 * The housing has its own axis, base -> bubble apex. Points given "on the dome axis"
 * are bubbleCentre + apexDirection * (dome-axis coordinate); the equator of the bubble
 * is coordinate 0.
 */
export const DOME_SPEC = {
  /** Degrees between the dome's own axis and the lens axis. */
  tiltDegrees: 32,
  /** Unit vector base -> bubble apex: leans to -X and slightly up. */
  apexDirection: [-0.498, 0.1812, 0.848],
  /** Clear polycarbonate bubble: a hemisphere on a 0.36 skirt, 0.16 thick. */
  bubbleCentre: [0, 0, 0.25],
  bubbleRadius: 2.8,
  bubbleInnerRadius: 2.64,
  bubbleApex: [-1.3943, 0.5075, 2.6245],
  /** Where the lens axis leaves the bubble (outer surface); the inner surface is at z = 2.89. */
  lensAxisExit: [0, 0, 3.05],
  /** Black gasket collar round the bubble: radii, and its dome-axis coordinate. */
  gasket: { inner: 2.8, outer: 3.1, axis: -0.12 },
  /** Lip of the white cover where the chamfer starts (the "trim ring"): centre and radius. */
  trimCentre: [0.1494, -0.0544, -0.0044],
  trimRadius: 3.24,
  /** Chamfer: from the lip out to the drum wall, with four pocketed Torx screws at radius 3.65. */
  chamferEndCentre: [0.5727, -0.2084, -0.7253],
  /** Drum: cylindrical wall, seam between cover and back box, mounting face. */
  baseRadius: 4.0,
  seamCentre: [1.2449, -0.4531, -1.8701],
  baseBackCentre: [1.6184, -0.589, -2.5062],
  /** Housing height along the dome axis (lip to mounting face) and total with the bubble. */
  baseHeight: 2.95,
  totalHeight: 6.05,
  /** IR board: a C-shaped annulus square to the lens axis, open at six o'clock. */
  irBoard: { z: [1.47, 1.51], inner: 1.07, outer: 2.1 },
  /** Six collimated IR LEDs: ring radius, base and tip z, angles round the lens axis in degrees. */
  ledRingRadius: 1.56,
  ledBaseZ: 1.51,
  ledTipZ: 2.01,
  ledRadius: 0.3,
  ledAngles: [40, 72, 128, 160, 205, 340],
  /** Rubber light shield round the lens front. */
  lightShield: { z: [1.5, 1.9], inner: 0.975, outer: 1.068 },
  /** Tilt pivots of the gimbal: bosses either side of the lens at this z, this far off the axis. */
  tiltPivot: { z: -0.3, radius: 1.56 },
  /** Camera block behind the mount; the sensor faces +Z at sensorZ. */
  cameraBlock: { z: [-2.1, -1.45], halfWidth: 0.85 },
  sensorZ: -1.434,
  /** Sphere that contains everything in dome.glb except the pigtail. */
  boundingSphere: { centre: [1.09, -0.401, -0.775], radius: 4.762 },
} as const
