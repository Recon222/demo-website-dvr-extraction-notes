import * as THREE from 'three'

/**
 * Materials for the varifocal lens. The GLB only carries geometry, UVs (u round the
 * axis, v along the surface) and baked AO in vertex colours; everything about the look
 * is decided here. Surface detail comes from two small textures generated at load, so
 * nothing but the GLB crosses the wire.
 */

export const LENS_ORANGE = '#ff812f'

/** Deterministic value noise so the generated textures are identical on every load. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function finishRepeating(tex: THREE.DataTexture, repeatU: number, repeatV: number) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatU, repeatV)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

/** Tileable height field: random values, box-blurred with wrap-around. */
export function heightField(size: number, seed: number, blurU: number, blurV: number) {
  const rnd = mulberry32(seed)
  let h = new Float32Array(size * size)
  for (let i = 0; i < h.length; i++) h[i] = rnd()
  const pass = (radius: number, horizontal: boolean) => {
    if (radius < 1) return
    const out = new Float32Array(h.length)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let sum = 0
        for (let k = -radius; k <= radius; k++) {
          const xx = horizontal ? (x + k + size) % size : x
          const yy = horizontal ? y : (y + k + size) % size
          sum += h[yy * size + xx]
        }
        out[y * size + x] = sum / (radius * 2 + 1)
      }
    }
    h = out
  }
  pass(blurU, true)
  pass(blurV, false)
  let min = Infinity
  let max = -Infinity
  for (let i = 0; i < h.length; i++) {
    if (h[i] < min) min = h[i]
    if (h[i] > max) max = h[i]
  }
  for (let i = 0; i < h.length; i++) h[i] = (h[i] - min) / (max - min)
  return h
}

export function normalFromHeight(h: Float32Array, size: number, strength: number) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = h[y * size + ((x - 1 + size) % size)]
      const r = h[y * size + ((x + 1) % size)]
      const d = h[((y - 1 + size) % size) * size + x]
      const u = h[((y + 1) % size) * size + x]
      const n = new THREE.Vector3((l - r) * strength, (d - u) * strength, 1).normalize()
      const i = (y * size + x) * 4
      data[i] = Math.round((n.x * 0.5 + 0.5) * 255)
      data[i + 1] = Math.round((n.y * 0.5 + 0.5) * 255)
      data[i + 2] = Math.round((n.z * 0.5 + 0.5) * 255)
      data[i + 3] = 255
    }
  }
  return new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
}

/** Roughness lives in the green channel, as MeshStandardMaterial.roughnessMap reads it. */
function roughnessFromHeight(h: Float32Array, size: number, low: number, high: number) {
  const data = new Uint8Array(size * size * 4)
  for (let i = 0; i < h.length; i++) {
    const v = Math.round((low + (high - low) * h[i]) * 255)
    data[i * 4] = 255
    data[i * 4 + 1] = v
    data[i * 4 + 2] = 0
    data[i * 4 + 3] = 255
  }
  return new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
}

export type LensMaterials = {
  /** Multiplier on the barrel's inner walls and iris plates; LensModel lowers it while the camera is inside. */
  interiorShade: { value: number }
  byName: Record<string, THREE.Material>
  /** Keyed by shell node name, e.g. `Glass_Front_F`. */
  glass: Record<string, THREE.MeshPhysicalMaterial>
  dispose: () => void
}

/**
 * Coated glass. Each refracting element gets its own thin-film thickness, so the
 * stacked reflections separate into magenta, green and amber the way multicoating
 * does. Blending is reflection + background x (1 - opacity): the reflection is added
 * at full strength instead of being scaled by opacity, and the element only dims what
 * is behind it slightly. With the canvas alpha over the DOM that is exactly a pane of
 * coated glass over the page. No transmission pass.
 */
// Coating thickness in nm for a high-index (n = 2.1) quarter/half-wave stack stand-in.
// The film is denser than the glass, so reflection peaks where 4nd = (2m + 1) lambda:
const MAGENTA = 252 // peaks at 706 and 423 nm, null at 529
const GREEN = 189 // peak at 529 nm
const AMBER = 214 // peak at 599 nm, null at 449
const BLUE = 164 // peak at 459 nm
// Front element of an IR-corrected CCTV lens: the dull red glint seen in every dome photo.
const IR_RED = 236 // peaks at 661 and 396 nm, null at 496

function glass(thickness: number, opacity: number, envMapIntensity: number) {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    metalness: 0,
    roughness: 0.05,
    ior: 1.52,
    specularIntensity: 1,
    iridescence: 1,
    iridescenceIOR: 2.1,
    iridescenceThicknessMinimum: thickness,
    iridescenceThicknessMaximum: thickness,
    envMapIntensity,
    transparent: true,
    opacity,
    // Each shell is one open surface seen from either side: one pass, no back-then-front.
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
  // The two rim lights exist to outline the black barrel. On glass they would be hot
  // pin highlights that envMapIntensity cannot dim and that the barrel would really
  // shade, so the glass keeps only its environment reflection.
  const DIRECT = 'vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;'
  material.onBeforeCompile = (shader) => {
    if (!shader.fragmentShader.includes(DIRECT)) {
      console.warn('lens glass: three changed its specular sum; direct highlights are not removed')
      return
    }
    shader.fragmentShader = shader.fragmentShader.replace(DIRECT, 'vec3 totalSpecular = reflectedLight.indirectSpecular;')
  }
  material.customProgramCacheKey = () => 'lens-glass-indirect-only'
  // LensModel scales envMapIntensity down from this while the camera is inside the barrel.
  material.userData.envMapIntensity = envMapIntensity
  return material
}

export function createLensMaterials(): LensMaterials {
  const SIZE = 256
  const grainHeight = heightField(SIZE, 7, 1, 1)
  const brushedHeight = heightField(SIZE, 23, 24, 0)

  // Bead-blast grain: isotropic bumps about 0.02 units across.
  const grainNormal = finishRepeating(normalFromHeight(grainHeight, SIZE, 2.2), 26, 26)
  const grainNormalCoarse = finishRepeating(normalFromHeight(grainHeight, SIZE, 3.0), 34, 34)
  // Lathe-turned streaks: stretched round the axis (u), fine along it (v).
  const brushedRough = finishRepeating(roughnessFromHeight(brushedHeight, SIZE, 0.55, 1), 1, 14)
  const brushedNormal = finishRepeating(normalFromHeight(brushedHeight, SIZE, 1.2), 1, 14)
  const textures = [grainNormal, grainNormalCoarse, brushedRough, brushedNormal]

  const paint = (color: string, emissive: number) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: emissive,
      roughness: 0.62,
      metalness: 0,
      // The marks float 0.0025 above the metal; the offset keeps them stable at grazing angles.
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })

  // The studio's lights cast no shadows, so inside the barrel they would light walls and
  // iris plates that the barrel really shades. Their output is scaled by one shared
  // uniform, which LensModel lowers as the camera goes in.
  const interiorShade = { value: 1 }
  const OUTGOING = 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;'
  const shaded = <T extends THREE.Material>(material: T) => {
    material.onBeforeCompile = (shader) => {
      if (!shader.fragmentShader.includes(OUTGOING)) {
        console.warn('lens interior: three changed its outgoing-light sum; the interior is not shaded')
        return
      }
      shader.uniforms.uInteriorShade = interiorShade
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform float uInteriorShade;\nvoid main() {')
        .replace(OUTGOING, `${OUTGOING}\n\toutgoingLight *= uInteriorShade;`)
    }
    material.customProgramCacheKey = () => 'lens-interior-shade'
    return material
  }

  const byName: Record<string, THREE.Material> = {
    Anodised: new THREE.MeshPhysicalMaterial({
      color: 0x0d0d0f,
      metalness: 0.15,
      roughness: 0.42,
      normalMap: grainNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      clearcoat: 0.35,
      clearcoatRoughness: 0.38,
      vertexColors: true,
    }),
    RingMetal: new THREE.MeshPhysicalMaterial({
      color: 0x3b3b41,
      metalness: 1,
      roughness: 0.46,
      roughnessMap: brushedRough,
      normalMap: brushedNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      anisotropy: 0.75,
      anisotropyRotation: 0,
      vertexColors: true,
    }),
    Chrome: new THREE.MeshPhysicalMaterial({
      color: 0xb9bbc2,
      metalness: 1,
      roughness: 0.32,
      roughnessMap: brushedRough,
      anisotropy: 0.6,
      vertexColors: true,
    }),
    Nickel: new THREE.MeshPhysicalMaterial({
      color: 0xcfcbc2,
      metalness: 1,
      roughness: 0.34,
      roughnessMap: brushedRough,
      anisotropy: 0.45,
      vertexColors: true,
    }),
    Interior: shaded(new THREE.MeshStandardMaterial({
      color: 0x060606,
      metalness: 0,
      roughness: 0.9,
      vertexColors: true,
    })),
    NameRing: new THREE.MeshPhysicalMaterial({
      color: 0x0a0a0c,
      metalness: 0.1,
      roughness: 0.36,
      normalMap: grainNormal,
      normalScale: new THREE.Vector2(0.2, 0.2),
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      vertexColors: true,
    }),
    PaintWhite: paint('#e8e5dc', 0.22),
    PaintOrange: paint(LENS_ORANGE, 0.55),
    PodPlastic: new THREE.MeshPhysicalMaterial({
      color: 0x0e0e10,
      metalness: 0,
      roughness: 0.52,
      normalMap: grainNormalCoarse,
      normalScale: new THREE.Vector2(0.14, 0.14),
      vertexColors: true,
    }),
    Rubber: new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0c,
      metalness: 0,
      roughness: 0.68,
      sheen: 0.4,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0x30343a),
      vertexColors: true,
    }),
    // Iris plates are blackened shim stock: nearly matte, a faint satin sheen.
    // Blackened shim stock, deep inside the barrel where no studio light reaches: unlit.
    Blade: new THREE.MeshBasicMaterial({ color: 0x050506 }),
    // Neutral-density gel over the notch of one plate: dims what is behind it.
    IrisND: new THREE.MeshStandardMaterial({
      color: 0x050506,
      metalness: 0,
      roughness: 0.35,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  }

  // One material per refracting surface, keyed by shell node name. From either end of
  // the lens the first three surfaces read magenta, green (or amber), amber (or green).
  const glassByNode: Record<string, THREE.MeshPhysicalMaterial> = {
    Glass_Front_F: glass(IR_RED, 0.03, 0.16),
    Glass_Front_R: glass(GREEN, 0.03, 0.1),
    Glass_Inner1_F: glass(AMBER, 0.03, 0.1),
    Glass_Inner1_R: glass(BLUE, 0.03, 0.1),
    Glass_Inner2_F: glass(MAGENTA, 0.03, 0.1),
    Glass_Inner2_R: glass(GREEN, 0.03, 0.1),
    Glass_Rear_F: glass(AMBER, 0.03, 0.1),
    Glass_Rear_R: glass(MAGENTA, 0.03, 0.16),
  }

  return {
    byName,
    interiorShade,
    glass: glassByNode,
    dispose() {
      for (const m of Object.values(byName)) m.dispose()
      for (const m of Object.values(glassByNode)) m.dispose()
      for (const t of textures) t.dispose()
    },
  }
}
