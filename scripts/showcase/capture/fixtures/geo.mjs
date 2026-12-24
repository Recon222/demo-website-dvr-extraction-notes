// The fictional town's projection. Its origin sits in open water on Lake Ontario, far from any
// shore, so every coordinate that appears on screen is a point on the lake.
export const ORIGIN = { lat: 43.5712, lng: -78.9145 }
const M_LAT = 1 / 111_320
const M_LNG = 1 / (111_320 * Math.cos((ORIGIN.lat * Math.PI) / 180))
const ROT = (-14 * Math.PI) / 180

/** Local metres (x along the east-west streets, y along the north-south ones) to [lng, lat]. */
export function ll(x, y) {
  const rx = x * Math.cos(ROT) - y * Math.sin(ROT)
  const ry = x * Math.sin(ROT) + y * Math.cos(ROT)
  return [+(ORIGIN.lng + rx * M_LNG).toFixed(6), +(ORIGIN.lat + ry * M_LAT).toFixed(6)]
}
