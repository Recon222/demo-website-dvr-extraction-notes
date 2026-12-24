'use client'

import { useGLTF } from '@react-three/drei'
import { type ThreeElements, useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { createLensMaterials } from './lensMaterials'
import { LENS_SPEC } from './lensSpec'

export const LENS_URL = '/showcase/lens/lens.glb'

/** Distance each iris plate slides along Y between iris = 0 and iris = 1. Written by build_lens.py. */
const BLADE_TRAVEL = 0.385

export type LensState = {
  /** 0 = wide open (plates hidden behind the housing), 1 = stopped down to a small diamond (never shut). */
  iris: number
  /** Zoom ring rotation about the optical axis, radians. */
  zoom: number
  /** Focus ring rotation about the optical axis, radians. */
  focus: number
}

export type LensHandle = {
  /** Apply values straight to the scene graph and request a frame. No React render. */
  set: (next: Partial<LensState>) => void
  group: THREE.Group | null
}

export type LensModelProps = Omit<ThreeElements['group'], 'ref'> & {
  ref?: React.Ref<LensHandle>
  iris?: number
  zoom?: number
  focus?: number
  /**
   * Optional mutable state read before every rendered frame. Mutate it from a scroll
   * handler and call `invalidate()`; values here win over the props.
   */
  state?: RefObject<LensState | null>
  /** Hide the auto-iris cable and plug (the pod stays). */
  cable?: boolean
  /** Called once the model is in the scene graph with its materials. */
  onLoaded?: () => void
}

/** renderOrder of the first glass shell; everything opaque draws before it. */
const GLASS_ORDER = 10
const scratch = new THREE.Vector3()
/** Share of the glass reflections left when the camera is inside the barrel. */
const INTERIOR_REFLECTION = 0.05
/** Share of the studio light left on the inner walls and iris plates when the camera is inside. */
const INTERIOR_SHADE = 0.1
/** Camera distance beyond either end (lens units) at which reflections are back to full. */
const INTERIOR_FADE_DISTANCE = 1.6

/**
 * Each glass shell is a spherical cap. The compressed file stores its normals in 8 bits,
 * which is fine for metal and visibly wobbles a mirror reflection, so they are rebuilt
 * exactly from the sphere the build script recorded on the node.
 */
function restoreSphereNormals(shell: THREE.Mesh) {
  const { vertex_z: vertexZ, curvature, facing } = shell.userData as { vertex_z?: number; curvature?: number; facing?: number }
  if (typeof vertexZ !== 'number' || typeof curvature !== 'number' || typeof facing !== 'number') return
  const centre = new THREE.Vector3(0, 0, vertexZ - curvature)
  // A cap bulging towards +Z has outward normals pointing away from its centre.
  const sign = Math.sign(curvature) * facing
  const position = shell.geometry.getAttribute('position')
  const normals = new Float32Array(position.count * 3)
  const p = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(shell.matrixWorld).sub(centre).normalize().multiplyScalar(sign)
    normals.set([p.x, p.y, p.z], i * 3)
  }
  const geometry = shell.geometry.clone()
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.deleteAttribute('tangent')
  shell.geometry = geometry
}

// Draco off (drei would fetch its decoder from a CDN); meshopt on, decoded by the
// decoder bundled in three-stdlib.
const useLensGLTF = () => useGLTF(LENS_URL, false, true)

export function LensModel({ ref, iris = 0, zoom = 0, focus = 0, state, cable = true, onLoaded, ...props }: LensModelProps) {
  const gltf = useLensGLTF()
  const invalidate = useThree((s) => s.invalidate)
  const group = useRef<THREE.Group>(null)

  const materials = useMemo(() => createLensMaterials(), [])
  useEffect(() => () => materials.dispose(), [materials])

  const rig = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const shells: THREE.Mesh[] = []
    const find = (name: string) => {
      const node = scene.getObjectByName(name)
      if (!node) throw new Error(`lens.glb is missing node "${name}"`)
      return node
    }
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return
      const source = node.material as THREE.Material
      const glass = materials.glass[node.name]
      // The iris plates are matched by node: in the shipped file their placeholder material
      // has the same colour as the barrel's and the optimiser merged the two.
      const next = glass ?? (node.name.startsWith('Blade_') && source.name !== 'IrisND' ? materials.byName.Blade : materials.byName[source.name])
      if (!next) throw new Error(`lens.glb uses unknown material "${source.name}"`)
      node.material = next
      if (glass) shells.push(node)
      if (source.name === 'IrisND') node.renderOrder = GLASS_ORDER - 1
    })
    scene.updateMatrixWorld(true)
    // Where each shell sits on the axis. Taken from its bounds, not its node origin:
    // quantisation moves mesh node origins.
    const box = new THREE.Box3()
    for (const shell of shells) shell.userData.axisZ = box.setFromObject(shell).getCenter(new THREE.Vector3()).z
    for (const shell of shells) restoreSphereNormals(shell)
    const irisNode = find('Iris')
    const travel = typeof irisNode.userData.blade_travel === 'number' ? irisNode.userData.blade_travel : BLADE_TRAVEL
    return {
      scene,
      zoomRing: find('ZoomRing'),
      focusRing: find('FocusRing'),
      bladeA: find('Blade_A'),
      bladeB: find('Blade_B'),
      cable: find('Cable'),
      shells,
      travel,
    }
  }, [gltf, materials])

  const applied = useRef<LensState>({ iris: NaN, zoom: NaN, focus: NaN })
  const apply = useMemo(
    () => (next: Partial<LensState>) => {
      const a = applied.current
      if (next.iris !== undefined && next.iris !== a.iris) {
        a.iris = next.iris
        const slide = THREE.MathUtils.clamp(next.iris, 0, 1) * rig.travel
        rig.bladeA.position.y = slide
        rig.bladeB.position.y = -slide
      }
      if (next.zoom !== undefined && next.zoom !== a.zoom) {
        a.zoom = next.zoom
        rig.zoomRing.rotation.z = next.zoom
      }
      if (next.focus !== undefined && next.focus !== a.focus) {
        a.focus = next.focus
        rig.focusRing.rotation.z = next.focus
      }
    },
    [rig],
  )

  useLayoutEffect(() => {
    applied.current = { iris: NaN, zoom: NaN, focus: NaN }
    apply(state?.current ?? { iris, zoom, focus })
    rig.cable.visible = cable
    invalidate()
  }, [apply, rig, iris, zoom, focus, cable, state, invalidate])

  // Glass shells blend, so they must draw far-to-near along the axis whichever end the
  // camera is at (or inside). Their order is recomputed only when the camera crosses one.
  const lastKey = useRef('')
  useFrame(({ camera }) => {
    if (state?.current) apply(state.current)
    if (!group.current) return
    const camZ = group.current.worldToLocal(scratch.copy(camera.position)).z
    const key = rig.shells.map((shell) => (shell.userData.axisZ > camZ ? '1' : '0')).join('')
    if (key === lastKey.current) return
    lastKey.current = key
    const sorted = [...rig.shells].sort((a, b) => Math.abs(b.userData.axisZ - camZ) - Math.abs(a.userData.axisZ - camZ))
    sorted.forEach((shell, i) => {
      shell.renderOrder = GLASS_ORDER + i
    })
  })

  // The environment map knows nothing about the barrel, so from inside it the glass
  // would mirror softboxes that the barrel actually hides. Reflections fade as the
  // camera closes on either end and stay low while it is inside.
  const lastFade = useRef(-1)
  const boundEnvironment = useRef<THREE.Texture | null>(null)
  useFrame(({ camera, scene }) => {
    if (!group.current) return
    // material.envMapIntensity only scales a material's own envMap, never
    // scene.environment, so the glass is handed the studio's map explicitly. It is the
    // same prefiltered texture: no second environment.
    if (scene.environment !== boundEnvironment.current) {
      boundEnvironment.current = scene.environment
      for (const shell of rig.shells) {
        const material = shell.material as THREE.MeshPhysicalMaterial
        material.envMap = scene.environment
        material.needsUpdate = true
      }
    }
    const p = group.current.worldToLocal(scratch.copy(camera.position))
    const axial = Math.max(p.z - LENS_SPEC.zFrontRim, LENS_SPEC.zThreadEnd - p.z)
    const radial = Math.hypot(p.x, p.y) - 1
    const outside = THREE.MathUtils.smoothstep(Math.max(axial, radial), 0, INTERIOR_FADE_DISTANCE)
    const fade = INTERIOR_REFLECTION + (1 - INTERIOR_REFLECTION) * outside
    if (Math.abs(fade - lastFade.current) < 0.004) return
    lastFade.current = fade
    materials.interiorShade.value = INTERIOR_SHADE + (1 - INTERIOR_SHADE) * outside
    for (const shell of rig.shells) {
      const material = shell.material as THREE.MeshPhysicalMaterial
      material.envMapIntensity = material.userData.envMapIntensity * fade
    }
  })

  useEffect(() => {
    onLoaded?.()
    // Fire once per mounted model, not when the callback identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig])

  useImperativeHandle(
    ref,
    () => ({
      set(next) {
        apply(next)
        invalidate()
      },
      get group() {
        return group.current
      },
    }),
    [apply, invalidate],
  )

  return (
    <group ref={group} {...props}>
      <primitive object={rig.scene} />
    </group>
  )
}

export const preloadLens = () => useGLTF.preload(LENS_URL, false, true)
