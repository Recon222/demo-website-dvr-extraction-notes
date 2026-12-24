import {
  ACESFilmicToneMapping, AdditiveBlending, CanvasTexture, Color, DoubleSide, EquirectangularReflectionMapping, Group,
  LinearFilter, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NoColorSpace, Object3D,
  PerspectiveCamera, RepeatWrapping, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader,
  Vector3, WebGLRenderer, type Material, type Texture,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

/**
 * Where the ball points. `pan` is degrees around the mount axis, positive
 * toward the visitor's right. `tilt` is degrees up from straight down. `ir`
 * is how far the night switch has gone, 0 to 1. `zoom` scales the camera from
 * its ceiling point, so the mount never leaves the top of the box.
 */
export type Pose = { pan: number; tilt: number; ir: number; zoom: number }

export type CameraScene = {
  /** Move toward a pose. `snap` skips the easing (scroll scrubbing eases itself). */
  aim(pose: Partial<Pose>, snap?: boolean): void
  resize(): void
  stats(): { calls: number; triangles: number; geometries: number; textures: number }
  dispose(): void
}

export const ASSETS = {
  model: '/showcase/camera/camera.glb',
  occlusion: '/showcase/camera/camera-ao.webp',
  environment: '/showcase/camera/studio.hdr',
}

/** The face of the ball meets the locking ring beyond this tilt. */
export const MAX_TILT = 63

// Model measurements, from tools/camera/build_camera.py (one unit is 10 cm).
const BALL_Y = -0.66
const LED_COUNT = 12
const LED_RADIUS = 0.245
const LED_DEPTH = 0.30
const ACCENT = '#ff812f'

function grain(size: number, draw: (set: (x: number, y: number, r: number, g: number, b: number) => void) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  const image = context.createImageData(size, size)
  draw((x, y, r, g, b) => {
    const i = (y * size + x) * 4
    image.data[i] = r
    image.data[i + 1] = g
    image.data[i + 2] = b
    image.data[i + 3] = 255
  })
  context.putImageData(image, 0, 0)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = NoColorSpace
  return texture
}

/** Orange-peel normal map for powder coat: smoothed noise turned into slopes. */
function peel() {
  const size = 128
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const height = new Float32Array(size * size).map(random)
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)]
  for (let pass = 0; pass < 2; pass++) {
    const copy = height.slice()
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let sum = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += copy[((y + dy + size) % size) * size + ((x + dx + size) % size)]
      height[y * size + x] = sum / 9
    }
  }
  return grain(size, set => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * 6
      const dy = (at(x, y + 1) - at(x, y - 1)) * 6
      set(x, y, 128 + dx * 127, 128 + dy * 127, 255)
    }
  })
}

/** Brushed-metal roughness: streaks that run around the part (along u). */
function brushed() {
  const size = 256
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const rows = Array.from({ length: size }, random)
  return grain(size, set => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = 150 + (rows[y] - 0.5) * 120 + (random() - 0.5) * 24
      set(x, y, v, v, v)
    }
  })
}

function halo() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  const fill = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  fill.addColorStop(0, 'rgba(255,214,190,1)')
  fill.addColorStop(0.14, 'rgba(255,120,70,.7)')
  fill.addColorStop(0.4, 'rgba(255,70,30,.18)')
  fill.addColorStop(1, 'rgba(255,60,20,0)')
  context.fillStyle = fill
  context.fillRect(0, 0, size, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export async function createCameraScene(canvas: HTMLCanvasElement, onLost: () => void): Promise<CameraScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.3
  canvas.addEventListener('webglcontextlost', onLost)

  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 1, 1, 20)
  // The visitor stands under the camera and looks up at it. The ceiling
  // point sits at the top edge of the box and the box is 2.4 units tall there.
  const elevation = MathUtils.degToRad(21)
  const distance = 5.6
  const eye = new Vector3(0, -1.08, 0)
  camera.position.set(0, eye.y - Math.sin(elevation) * distance, Math.cos(elevation) * distance)
  camera.lookAt(eye)

  const [gltf, occlusion, environment] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(ASSETS.model),
    new TextureLoader().loadAsync(ASSETS.occlusion),
    new HDRLoader().loadAsync(ASSETS.environment),
  ])
  environment.mapping = EquirectangularReflectionMapping
  scene.environment = environment
  scene.environmentRotation.set(0, MathUtils.degToRad(-90), 0)
  occlusion.flipY = false
  occlusion.channel = 1
  occlusion.colorSpace = NoColorSpace
  occlusion.minFilter = LinearFilter
  occlusion.generateMipmaps = false

  const peelMap = peel()
  peelMap.repeat.set(10, 10)
  const brushMap = brushed()
  brushMap.repeat.set(1, 2)

  const baked = { aoMap: occlusion, aoMapIntensity: 1 }
  const glass = { transparent: true, depthWrite: false, roughness: 0.02, metalness: 0 }
  const body = new MeshPhysicalMaterial({
    ...baked, color: '#2c2e33', roughness: 0.46, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.4,
    normalMap: peelMap, envMapIntensity: 1.25,
  })
  body.normalScale.set(0.22, 0.22)
  const dome = new MeshPhysicalMaterial({
    color: '#4a332c', roughness: 0.08, transparent: true, opacity: 0.9, emissive: new Color('#d8300c'), emissiveIntensity: 0,
  })
  const die = new MeshBasicMaterial({ color: '#7a5a34' })
  const coated = (thickness: [number, number], reflect: number, roughness = 0.02) => new MeshPhysicalMaterial({
    ...glass, roughness, color: '#000', blending: AdditiveBlending, ior: 1.9, iridescence: 1, iridescenceIOR: 1.55,
    iridescenceThicknessMinimum: thickness[0], iridescenceThicknessMaximum: thickness[1], envMapIntensity: reflect,
  })
  const materials: Record<string, Material> = {
    body,
    // Polished and anodised metal takes its shape from reflections. The baked
    // occlusion is too coarse for mirror-like parts and shows as blocks.
    metal: new MeshPhysicalMaterial({
      color: '#b9bcc3', metalness: 1, roughness: 0.3, envMapIntensity: 1.15,
    }),
    steel: new MeshPhysicalMaterial({ color: '#9b9ea4', metalness: 1, roughness: 0.3 }),
    pcb: new MeshPhysicalMaterial({ ...baked, aoMapIntensity: 0.6, color: '#1d2024', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    // A little self-colour keeps the gasket orange in the shade of the recess.
    gasket: new MeshPhysicalMaterial({ ...baked, aoMapIntensity: 0.5, color: '#c4551a', roughness: 0.78, sheen: 0.4, sheenRoughness: 0.5, emissive: ACCENT, emissiveIntensity: 0.03 }),
    // Baffles are matte on purpose: a glossy cone smears the studio into a fan of streaks.
    lens_black: new MeshPhysicalMaterial({ color: '#070708', roughness: 0.92, metalness: 0, envMapIntensity: 0.5 }),
    bezel: new MeshPhysicalMaterial({ color: '#0d0d0f', roughness: 0.34, metalness: 0.75 }),
    engraving: new MeshPhysicalMaterial({ color: '#b8babd', roughness: 0.7, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    groove: new MeshPhysicalMaterial({ color: '#08080a', roughness: 0.6, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    sensor: new MeshPhysicalMaterial({ color: '#150b2a', metalness: 1, roughness: 0.18, iridescence: 1, iridescenceIOR: 2 }),
    photocell: new MeshPhysicalMaterial({ ...baked, color: '#8a5312', roughness: 0.2, clearcoat: 1 }),
    smd: new MeshPhysicalMaterial({ ...baked, color: '#2d2c2b', roughness: 0.5 }),
    led_dome: dome,
    led_die: die,
    lens_glass: coated([260, 420], 1.6),
    glass_clear: new MeshPhysicalMaterial({ ...glass, color: '#000', blending: AdditiveBlending, envMapIntensity: 0.55, ior: 1.52 }),
    glass_smoked: new MeshPhysicalMaterial({ ...glass, color: '#050505', opacity: 0.36, envMapIntensity: 1.3, ior: 1.52 }),
  }
  // Coatings differ from element to element: magenta in front, green behind.
  const elements = [coated([250, 330], 1.4), coated([380, 470], 1.6, 0.3), coated([300, 380], 1.6, 0.36), coated([420, 520], 1.4, 0.42)]
  // Back to front along the lens axis, so blending never depends on a sort.
  const order = ['sensor', 'lens_glass', 'lens_glass', 'lens_glass', 'lens_glass', 'led_dome', 'glass_clear', 'glass_smoked']
  const slots = Object.keys(materials).sort((x, y) => y.length - x.length)

  const root = gltf.scene
  let ball: Object3D = root
  root.traverse(node => {
    if (node.name === 'Ball') ball = node
    if (!(node instanceof Mesh)) return
    // The loader strips the dot from `lens_glass.2`, so match on the slot name the mesh starts with.
    const slot = slots.find(name => node.name.startsWith(name)) ?? 'body'
    const element = slot === 'lens_glass' ? Number(node.name.replace(/\D/g, '') || 1) : 0
    node.material = element ? elements[element - 1] : materials[slot]
    node.renderOrder = element ? 6 - element : order.indexOf(slot) + 1
    if (!node.geometry.attributes.uv1) (node.material as MeshPhysicalMaterial).aoMap = null
  })
  ball.rotation.order = 'YXZ'
  scene.add(root)

  const glow = new SpriteMaterial({ map: halo(), blending: AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 })
  const emitters = new Group()
  const sprites: Sprite[] = []
  for (let k = 0; k < LED_COUNT; k++) {
    const angle = MathUtils.degToRad(90 - (360 * k) / LED_COUNT)
    const sprite = new Sprite(glow.clone())
    sprite.position.set(LED_RADIUS * Math.cos(angle), LED_RADIUS * Math.sin(angle), LED_DEPTH)
    sprite.scale.setScalar(0.17)
    sprite.renderOrder = 20
    sprites.push(sprite)
    emitters.add(sprite)
  }
  ball.add(emitters)

  const now: Pose = { pan: 0, tilt: MAX_TILT, ir: 0, zoom: 1 }
  const goal: Pose = { ...now }
  const facing = new Vector3()
  const toEye = new Vector3()
  const centre = new Vector3()
  const hot = new Color('#ff9a6a')
  const cold = new Color('#7a5a34')
  let frame = 0
  let last = 0
  let disposed = false

  const draw = () => {
    ball.rotation.set(MathUtils.degToRad(90 - now.tilt), MathUtils.degToRad(now.pan), 0)
    root.scale.setScalar(now.zoom)
    ball.updateWorldMatrix(true, false)
    // An emitter is a narrow beam: it flares when the lens faces the visitor.
    facing.set(0, 0, 1).transformDirection(ball.matrixWorld)
    centre.set(0, BALL_Y * now.zoom, 0)
    toEye.copy(camera.position).sub(centre).normalize()
    const toward = Math.max(0, facing.dot(toEye))
    sprites.forEach((sprite, k) => {
      // The ring lights clockwise from twelve o'clock as the switch travels.
      const lit = MathUtils.smoothstep(now.ir * (LED_COUNT + 5) - k, 0, 5)
      sprite.material.opacity = lit * (0.2 + 0.32 * toward ** 3)
      sprite.scale.setScalar(0.085 + 0.04 * toward * lit)
    })
    dome.emissiveIntensity = now.ir * 0.9
    die.color.lerpColors(cold, hot, now.ir)
    renderer.render(scene, camera)
  }

  const step = (time: number) => {
    frame = 0
    if (disposed) return
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016)
    last = time
    const ease = 1 - Math.exp(-dt * 7)
    let moving = false
    for (const key of ['pan', 'tilt', 'ir', 'zoom'] as const) {
      const gap = goal[key] - now[key]
      if (Math.abs(gap) < (key === 'pan' || key === 'tilt' ? 0.02 : 0.002)) now[key] = goal[key]
      else {
        now[key] += gap * ease
        moving = true
      }
    }
    draw()
    if (moving) frame = requestAnimationFrame(step)
  }
  const wake = () => {
    if (!frame && !disposed) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }

  const resize = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    draw()
  }
  resize()

  return {
    aim(pose, snap) {
      Object.assign(goal, pose)
      goal.tilt = Math.min(MAX_TILT, Math.max(0, goal.tilt))
      if (snap) Object.assign(now, goal)
      wake()
    },
    resize,
    stats() {
      draw()
      const { render, memory } = renderer.info
      return { calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures }
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLost)
      root.traverse(node => { if (node instanceof Mesh) node.geometry.dispose() })
      const used: (Material | Texture)[] = [...Object.values(materials), ...elements, occlusion, environment, peelMap, brushMap]
      sprites.forEach(sprite => { sprite.material.map?.dispose(); sprite.material.dispose() })
      glow.map?.dispose()
      glow.dispose()
      used.forEach(item => item.dispose())
      renderer.dispose()
    },
  }
}
