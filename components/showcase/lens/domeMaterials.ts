import * as THREE from 'three'

import { finishRepeating, heightField, normalFromHeight } from './lensMaterials'

/**
 * Materials for dome.glb, by placeholder name. Like the lens, the file carries only
 * geometry, UVs and baked AO; the look is decided here.
 */

export type DomeMaterials = {
  byName: Record<string, THREE.Material>
  /** Emissive LED dies and their additive glow cards: driven by `ir`. */
  die: THREE.MeshStandardMaterial
  glow: THREE.MeshBasicMaterial
  /** Materials that need the studio environment bound as their own envMap, because they scale it. */
  shells: THREE.MeshStandardMaterial[]
  dispose: () => void
}

/** Brightness of the LED dies and glow at ir = 1. 850 nm emitters show a dull deep red. */
const DIE_EMISSIVE = 0.9
const GLOW_OPACITY = 0.6
/** Share of the studio environment the white housing takes. */
const BODY_ENVIRONMENT = 0.62

function glowMap(size = 64) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot((x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5) * 2
      const core = Math.exp(-d * d * 22)
      const halo = Math.pow(Math.max(0, 1 - d), 2.4) * 0.45
      const v = Math.min(1, core + halo)
      data.set([255 * v, 255 * v * v * v * 0.22, 255 * v * v * v * 0.16, 255], (y * size + x) * 4)
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

/**
 * Reflection-only clear shell (bubble, LED epoxy): reflection + background x (1 - opacity),
 * the same blend the lens elements use, so the page and everything inside stay visible
 * and the surface only adds its highlights. `opacity` is the smoke.
 */
function clearShell(opacity: number, roughness: number, ior: number, envMapIntensity: number) {
  return new THREE.MeshPhysicalMaterial({
    envMapIntensity,
    color: 0x000000,
    metalness: 0,
    roughness,
    ior,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    premultipliedAlpha: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  })
}

export function createDomeMaterials(): DomeMaterials {
  const SIZE = 256
  // Powder coat over a die casting: a fine orange-peel.
  const peel = finishRepeating(normalFromHeight(heightField(SIZE, 41, 2, 2), SIZE, 2.4), 10, 10)
  const glowTexture = glowMap()

  const die = new THREE.MeshStandardMaterial({
    color: 0x1a0606,
    emissive: 0xd00a06,
    emissiveIntensity: 0,
    roughness: 0.5,
    metalness: 0,
  })
  const glow = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: 0xff1206,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  })

  const epoxy = clearShell(0.14, 0.1, 1.5, 0.9)
  // Clear, not smoked: these IR domes are clear polycarbonate over a black liner.
  const bubble = clearShell(0.035, 0.04, 1.585, 0.5)
  // Die-cast housing in a fine-matte warm off-white powder coat. Albedo is held near
  // 0.75 and its share of the studio environment is cut so the white keeps its form
  // under softboxes that were tuned for black anodising.
  const body = new THREE.MeshStandardMaterial({
    color: 0xdedbd3,
    metalness: 0,
    roughness: 0.72,
    normalMap: peel,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: BODY_ENVIRONMENT,
    vertexColors: true,
  })

  const byName: Record<string, THREE.Material> = {
    CastBody: body,
    ScrewSteel: new THREE.MeshStandardMaterial({ color: 0xd0d0ca, metalness: 1, roughness: 0.62, vertexColors: true }),
    ScrewRecess: new THREE.MeshStandardMaterial({
      color: 0x040404,
      metalness: 0,
      roughness: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    Liner: new THREE.MeshStandardMaterial({ color: 0x0b0b0c, metalness: 0, roughness: 0.78, vertexColors: true }),
    GimbalMetal: new THREE.MeshStandardMaterial({ color: 0x0d0d0e, metalness: 0, roughness: 0.55, vertexColors: true }),
    Rubber: new THREE.MeshStandardMaterial({ color: 0x0a0a0b, metalness: 0, roughness: 0.74, vertexColors: true }),
    Pcb: new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0c,
      metalness: 0,
      roughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
      vertexColors: true,
    }),
    Silk: new THREE.MeshStandardMaterial({
      color: 0xd9d8d0,
      emissive: 0xd9d8d0,
      emissiveIntensity: 0.12,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    Smd: new THREE.MeshStandardMaterial({ color: 0x09090a, metalness: 0, roughness: 0.5, vertexColors: true }),
    CdS: new THREE.MeshStandardMaterial({ color: 0x7a1c10, roughness: 0.25 }),
    StatusLed: new THREE.MeshStandardMaterial({ color: 0x0c3a16, emissive: 0x2cff5a, emissiveIntensity: 0.5, roughness: 0.3 }),
    LedCeramic: new THREE.MeshStandardMaterial({ color: 0xd8d6cc, roughness: 0.6, vertexColors: true }),
    LogoGrey: new THREE.MeshStandardMaterial({
      color: 0x8b8b8d,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    LedMetal: new THREE.MeshStandardMaterial({ color: 0xa9a9a4, metalness: 1, roughness: 0.32, vertexColors: true }),
    LedDie: die,
    LedGlow: glow,
    LedEpoxy: epoxy,
    BubbleGlass: bubble,
    Sensor: new THREE.MeshPhysicalMaterial({
      color: 0x06090c,
      metalness: 0,
      roughness: 0.12,
      iridescence: 1,
      iridescenceIOR: 1.9,
      iridescenceThicknessMinimum: 240,
      iridescenceThicknessMaximum: 240,
    }),
  }

  return {
    byName,
    die,
    glow,
    shells: [epoxy, bubble, body],
    dispose() {
      for (const m of Object.values(byName)) m.dispose()
      peel.dispose()
      glowTexture.dispose()
    },
  }
}

export const DOME_IR = { DIE_EMISSIVE, GLOW_OPACITY } as const
