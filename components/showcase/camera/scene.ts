import {
  ACESFilmicToneMapping, AdditiveBlending, CanvasTexture, Color, EquirectangularReflectionMapping, Group,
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
 * is how far the night switch has gone, 0 to 1.
 */
export type Pose = { pan: number; tilt: number; ir: number }

export type CameraScene = {
  /** Move toward a pose. `snap` skips the easing (scroll scrubbing eases itself). */
  aim(pose: Partial<Pose>, snap?: boolean): void
  /** Where the lens centre is, in CSS pixels inside the canvas box. */
  lens(): { x: number; y: number }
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
const BALL_Y = -0.8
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
  fill.addColorStop(0, 'rgba(255,236,224,1)')
  fill.addColorStop(0.1, 'rgba(255,150,96,.85)')
  fill.addColorStop(0.32, 'rgba(255,84,40,.28)')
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
  // The visitor stands under the camera and looks up at it.
  const eye = new Vector3(0, -0.66, 0)
  const elevation = MathUtils.degToRad(21)
  const distance = 5.6
  camera.position.set(0, eye.y - Math.sin(elevation) * distance, Math.cos(elevation) * distance)
  camera.lookAt(eye)

  const [gltf, occlusion, environment] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(ASSETS.model),
    new TextureLoader().loadAsync(ASSETS.occlusion),
    new HDRLoader().loadAsync(ASSETS.environment),
  ])
  environment.mapping = EquirectangularReflectionMapping
  scene.environment = environment
  scene.environmentRotation.set(0, MathUtils.degToRad((window as unknown as { envTurn?: number }).envTurn ?? -90), 0)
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
    color: '#160806', roughness: 0.12, transparent: true, opacity: 0.86, emissive: new Color('#ff4a1c'), emissiveIntensity: 0,
  })
  const die = new MeshBasicMaterial({ color: '#2a1512' })
  const coated = (thickness: [number, number], reflect: number) => new MeshPhysicalMaterial({
    ...glass, color: '#000', blending: AdditiveBlending, ior: 1.9, iridescence: 1, iridescenceIOR: 1.55,
    iridescenceThicknessMinimum: thickness[0], iridescenceThicknessMaximum: thickness[1], envMapIntensity: reflect,
  })
  const materials: Record<string, Material> = {
    body,
    metal: new MeshPhysicalMaterial({
      ...baked, color: '#c9ccd2', metalness: 1, roughness: 0.34, roughnessMap: brushMap, anisotropy: 0.85,
      anisotropyRotation: 0, envMapIntensity: 1.35,
    }),
    steel: new MeshPhysicalMaterial({ ...baked, color: '#9b9ea4', metalness: 1, roughness: 0.3 }),
    pcb: new MeshPhysicalMaterial({ ...baked, color: '#15171a', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    gasket: new MeshPhysicalMaterial({ ...baked, color: ACCENT, roughness: 0.62, sheen: 0.4, sheenRoughness: 0.5 }),
    lens_black: new MeshPhysicalMaterial({ ...baked, color: '#060607', roughness: 0.38, metalness: 0.55 }),
    bezel: new MeshPhysicalMaterial({ ...baked, color: '#0d0d0f', roughness: 0.3, metalness: 0.75, roughnessMap: brushMap, anisotropy: 0.6 }),
    engraving: new MeshPhysicalMaterial({ color: '#d9dadc', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    sensor: new MeshPhysicalMaterial({ color: '#150b2a', metalness: 1, roughness: 0.18, iridescence: 1, iridescenceIOR: 2 }),
    photocell: new MeshPhysicalMaterial({ ...baked, color: '#8a5312', roughness: 0.2, clearcoat: 1 }),
    smd: new MeshPhysicalMaterial({ ...baked, color: '#2d2c2b', roughness: 0.5 }),
    led_dome: dome,
    led_die: die,
    lens_glass: coated([260, 420], 1.6),
    glass_clear: new MeshPhysicalMaterial({ ...glass, color: '#000', blending: AdditiveBlending, envMapIntensity: 1.5, ior: 1.52 }),
    glass_smoked: new MeshPhysicalMaterial({ ...glass, color: '#050505', opacity: 0.46, envMapIntensity: 2.4, ior: 1.52 }),
  }
  // Coatings differ from element to element: magenta in front, green behind.
  const elements = [coated([250, 330], 1.5), coated([380, 470], 1.3), coated([300, 380], 1.2), coated([420, 520], 1.1)]
  // Back to front along the lens axis, so blending never depends on a sort.
  const order = ['sensor', 'lens_glass.4', 'lens_glass.3', 'lens_glass.2', 'lens_glass', 'led_dome', 'glass_clear', 'glass_smoked']

  const root = gltf.scene
  let ball: Object3D = root
  root.traverse(node => {
    if (node.name === 'Ball') ball = node
    if (!(node instanceof Mesh)) return
    const [slot, variant] = node.name.split('.')
    node.material = slot === 'lens_glass' ? elements[variant ? Number(variant) - 1 : 0] : materials[slot] ?? body
    const layer = order.indexOf(node.name)
    if (layer >= 0) node.renderOrder = layer + 1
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

  const now: Pose = { pan: 0, tilt: MAX_TILT, ir: 0 }
  const goal: Pose = { ...now }
  const facing = new Vector3()
  const toEye = new Vector3()
  const centre = new Vector3()
  const hot = new Color('#ffd2b8')
  const cold = new Color('#2a1512')
  let frame = 0
  let last = 0
  let disposed = false

  const draw = () => {
    ball.rotation.set(MathUtils.degToRad(90 - now.tilt), MathUtils.degToRad(now.pan), 0)
    ball.updateWorldMatrix(true, false)
    // An emitter is a narrow beam: it flares when the lens faces the visitor.
    facing.set(0, 0, 1).transformDirection(ball.matrixWorld)
    centre.set(0, BALL_Y, 0)
    toEye.copy(camera.position).sub(centre).normalize()
    const toward = Math.max(0, facing.dot(toEye))
    sprites.forEach((sprite, k) => {
      // The ring lights clockwise from twelve o'clock as the switch travels.
      const lit = MathUtils.smoothstep(now.ir * (LED_COUNT + 5) - k, 0, 5)
      sprite.material.opacity = lit * (0.4 + 0.6 * toward ** 3)
      sprite.scale.setScalar(0.15 + 0.12 * toward * lit)
    })
    dome.emissiveIntensity = now.ir * 1.6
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
    for (const key of ['pan', 'tilt', 'ir'] as const) {
      const gap = goal[key] - now[key]
      if (Math.abs(gap) < (key === 'ir' ? 0.002 : 0.02)) now[key] = goal[key]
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
    // Keep the whole camera in a narrow box: fit the width when it is tight.
    const fit = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(12)) * Math.max(1, 0.95 / camera.aspect)))
    camera.fov = fit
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
    lens() {
      const point = new Vector3(0, 0, 0.34).applyMatrix4(ball.matrixWorld).project(camera)
      return { x: (point.x + 1) / 2 * canvas.clientWidth, y: (1 - point.y) / 2 * canvas.clientHeight }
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
