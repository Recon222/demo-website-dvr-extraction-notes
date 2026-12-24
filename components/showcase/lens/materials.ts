import * as THREE from 'three'

/**
 * The looks, keyed by the material names the Blender script assigns. The model
 * carries the geometry and the baked maps; what the surfaces are made of is
 * decided here, where it can be tuned against the page.
 */
export function makeMaterials(): Record<string, THREE.Material> {
  // Coated glass: a dark, near-clear body whose reflections carry the colour of
  // the anti-reflection coating. Thin-film iridescence gives the magenta and
  // green cast without a transmission pass.
  const glass = (tint: string, thickness: [number, number], opacity: number) => new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.02,
    metalness: 0,
    ior: 1.62,
    reflectivity: 0.9,
    transparent: true,
    opacity,
    iridescence: 1,
    iridescenceIOR: 1.38,
    iridescenceThicknessMinimum: thickness[0],
    iridescenceThicknessMaximum: thickness[1],
    envMapIntensity: 1.7,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const anodised = new THREE.MeshPhysicalMaterial({
    color: '#17171a', metalness: 0.8, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.45, envMapIntensity: 1.5,
  })
  const bare = new THREE.MeshPhysicalMaterial({
    color: '#c9cbd0', metalness: 1, roughness: 0.24, envMapIntensity: 1.3,
  })
  const brushed = new THREE.MeshPhysicalMaterial({
    color: '#8d9096', metalness: 1, roughness: 0.36, envMapIntensity: 1.2,
  })
  return {
    glass_front: glass('#0a0612', [320, 560], 0.5),
    glass_inner: glass('#06090c', [260, 420], 0.42),
    glass_filter_cyan: glass('#0f5560', [200, 320], 0.72),
    glass_filter_clear: glass('#0a0a0c', [240, 400], 0.28),
    glass_sensor: glass('#0b0a14', [380, 620], 0.4),
    metal_black: anodised,
    metal_bare: bare,
    metal_brushed: brushed,
    plastic_black: new THREE.MeshPhysicalMaterial({ color: '#161618', roughness: 0.62, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.6 }),
    plastic_grey: new THREE.MeshPhysicalMaterial({ color: '#5b5e63', roughness: 0.55, metalness: 0 }),
    pcb: new THREE.MeshPhysicalMaterial({ color: '#0d3b2a', roughness: 0.48, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.3 }),
    pcb_parts: new THREE.MeshPhysicalMaterial({ color: '#1b1b1e', roughness: 0.45, metalness: 0.5 }),
    led: new THREE.MeshPhysicalMaterial({ color: '#1a0f14', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.86, ior: 1.5, clearcoat: 1, envMapIntensity: 1.6 }),
    sensor_die: new THREE.MeshPhysicalMaterial({ color: '#1a1830', roughness: 0.18, metalness: 0.7, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessMinimum: 200, iridescenceThicknessMaximum: 700 }),
    interior_black: new THREE.MeshStandardMaterial({ color: '#030303', roughness: 0.95, metalness: 0 }),
    cable: new THREE.MeshStandardMaterial({ color: '#0e0e10', roughness: 0.7, metalness: 0 }),
    // The body: satin painted die-cast, a slightly warm white so it does not burn out on a black page.
    paint_white: new THREE.MeshPhysicalMaterial({ color: '#d8d8d6', roughness: 0.46, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.9 }),
    cable_white: new THREE.MeshStandardMaterial({ color: '#cfccc6', roughness: 0.62, metalness: 0 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: 0.92, metalness: 0 }),
    glass_window: glass('#07080a', [90, 140], 0.16),
    // Water-clear 5 mm LED domes: mostly transparent, with a hard highlight.
    led_ir: new THREE.MeshPhysicalMaterial({
      color: '#cfd6e0', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.62, ior: 1.5,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.8, depthWrite: false,
    }),
  }
}
