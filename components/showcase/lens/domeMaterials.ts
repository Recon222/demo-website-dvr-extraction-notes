import * as THREE from 'three'

import { createBubbleMaterial } from './bubbleMaterial'
import { finishRepeating, heightField, normalFromHeight } from './lensMaterials'

/**
 * Materials for dome.glb, by placeholder name. Like the lens, the file carries only
 * geometry, UVs and baked AO; the look is decided here.
 */

export type DomeMaterials = {
  byName: Record<string, THREE.Material>
  /** Emissive LED dies and their additive glow cards: driven by `ir`. */
  /** The camera block sits behind the lens in the dark of the base: unlit near-black. */
  cameraBlock: THREE.Material
  die: THREE.MeshStandardMaterial
  glow: THREE.MeshBasicMaterial
  /** Materials that need the studio environment bound as their own envMap, because they scale it. */
  shells: THREE.MeshStandardMaterial[]
  /** The bubble's inner surface (the outer one is `byName.BubbleGlass`). */
  bubbleInner: THREE.Material
  dispose: () => void
}

/** Brightness of the LED dies and glow at ir = 1. 850 nm emitters show a dull deep red. */
const DIE_EMISSIVE = 0.55
const GLOW_OPACITY = 0.3
/** Share of the studio environment the white housing takes. */
const BODY_ENVIRONMENT = 0.5
/** Share of the two hard rim lights the white housing takes. */
const BODY_DIRECT = 0.3

function glowMap(size = 64) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot((x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5) * 2
      const core = Math.exp(-d * d * 9) * 0.6
      const halo = Math.pow(Math.max(0, 1 - d), 2.6) * 0.4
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
  const foam = finishRepeating(normalFromHeight(heightField(SIZE, 77, 1, 1), SIZE, 3.5), 18, 6)
  const glowTexture = glowMap()

  const die = new THREE.MeshStandardMaterial({
    color: 0x1a0606,
    emissive: 0xa00604,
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

  // Moulded acrylic collimators: slightly milky (a little diffuse body), soft specular.
  const epoxy = clearShell(0.2, 0.3, 1.49, 0.4)
  epoxy.color.set(0x24272c)
  // Clear, not smoked: these IR domes are clear polycarbonate over a black liner.
  const bubble = createBubbleMaterial({ highlight: 0.4, rim: 0.62, key: [-0.52, 0.66, 0.54], size: [0.36, 0.25], opacity: 0.03, wear: 0.55, feather: 0.05 })
  // The inner surface repeats the highlight fainter, smaller and nearer the centre.
  const bubbleInner = createBubbleMaterial({ highlight: 0.13, rim: 0.22, key: [-0.44, 0.56, 0.7], size: [0.28, 0.19], opacity: 0.02, wear: 0.2, feather: 0.06 })
  // Die-cast housing in a fine-matte warm off-white powder coat. Albedo is held near
  // 0.75 and its share of the studio environment is cut so the white keeps its form
  // under softboxes that were tuned for black anodising.
  const body = new THREE.MeshStandardMaterial({
    color: 0xeeebe3,
    metalness: 0,
    roughness: 0.72,
    normalMap: peel,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: BODY_ENVIRONMENT,
    vertexColors: true,
  })
  // The two rim lights are hard and one-sided: right for outlining black metal, wrong
  // for a white casting, where they leave a sharp terminator. The housing takes only a
  // share of them and is lit mostly by the studio's hemisphere fill.
  const DIFFUSE = 'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;'
  body.onBeforeCompile = (shader) => {
    if (!shader.fragmentShader.includes(DIFFUSE)) {
      console.warn('dome housing: three changed its diffuse sum; rim lights are not softened')
      return
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      DIFFUSE,
      `vec3 totalDiffuse = reflectedLight.directDiffuse * ${BODY_DIRECT.toFixed(2)} + reflectedLight.indirectDiffuse;`,
    )
  }
  body.customProgramCacheKey = () => 'dome-body-soft-direct'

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
    Liner: new THREE.MeshStandardMaterial({ color: 0x070708, metalness: 0, roughness: 0.9, vertexColors: true }),
    GimbalMetal: new THREE.MeshStandardMaterial({ color: 0x0a0a0b, metalness: 0, roughness: 0.72, vertexColors: true }),
    Rubber: new THREE.MeshStandardMaterial({ color: 0x0a0a0b, metalness: 0, roughness: 0.74, vertexColors: true }),
    Pcb: new THREE.MeshPhysicalMaterial({
      color: 0x060607,
      metalness: 0,
      roughness: 0.92,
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
    LedCeramic: new THREE.MeshStandardMaterial({ color: 0x8f8d86, roughness: 0.7, vertexColors: true }),
    // Foam light seal round the lens front: dead matte, open-cell texture.
    Foam: new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 1, normalMap: foam, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true }),
    // Wire loom: colours come from the vertex colours the build script painted.
    Wire: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, vertexColors: true }),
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
    cameraBlock: new THREE.MeshBasicMaterial({ color: 0x040405 }),
    die,
    glow,
    shells: [epoxy, body],
    bubbleInner,
    dispose() {
      for (const m of Object.values(byName)) m.dispose()
      bubbleInner.dispose()
      this.cameraBlock.dispose()
      peel.dispose()
      foam.dispose()
      glowTexture.dispose()
    },
  }
}

export const DOME_IR = { DIE_EMISSIVE, GLOW_OPACITY } as const
