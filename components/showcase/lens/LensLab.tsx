'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'

import { DomeModel, type DomeState } from './DomeModel'
import { LensModel } from './LensModel'
import { LENS_GL, LensStudio, configureLensRenderer } from './LensStudio'

export type LensLabParams = {
  cam: [number, number, number]
  target: [number, number, number]
  /** Camera up vector; the dome hangs bubble-down when this is minus its apex direction. */
  up: [number, number, number]
  fov: number
  /** Near plane; the tour cuts away everything nearer than the barrel. */
  near: number
  iris: number
  zoom: number
  focus: number
  ir: number
  model: 'dome' | 'lens'
  cable: boolean
  /** Checkerboard DOM behind a transparent canvas, to judge see-through and alpha. */
  backdrop: boolean
  env: number
}

declare global {
  interface Window {
    __lensLab?: { ready: boolean; calls: number; triangles: number; geometries: number; textures: number }
  }
}

function Rig({ params }: { params: LensLabParams }) {
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    camera.position.set(...params.cam)
    camera.up.set(...params.up).normalize()
    camera.lookAt(new THREE.Vector3(...params.target))
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = params.fov
      camera.near = params.near
      camera.updateProjectionMatrix()
    }
    invalidate()
  }, [camera, invalidate, params])
  return null
}

/** Publishes renderer statistics once the model's first frames are on screen. */
function Probe() {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const frames = useRef(0)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      frames.current += 1
      if (frames.current < 4) {
        invalidate()
        raf = requestAnimationFrame(tick)
        return
      }
      window.__lensLab = {
        ready: true,
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [gl, invalidate])
  return null
}

export function LensLab({ params }: { params: LensLabParams }) {
  // Driven through the mutable state object, the same path the scroll scene uses.
  const state = useRef<DomeState>({ iris: params.iris, zoom: params.zoom, focus: params.focus, ir: params.ir })
  useEffect(() => {
    state.current = { iris: params.iris, zoom: params.zoom, focus: params.focus, ir: params.ir }
  }, [params])
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: params.backdrop
          ? 'repeating-conic-gradient(#f4f4f5 0% 25%, #ff812f 0% 50%) 50% / 80px 80px'
          : '#09090b',
      }}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={LENS_GL}
        onCreated={configureLensRenderer}
        camera={{ fov: params.fov, near: 0.02, far: 60, position: params.cam }}
      >
        <Rig params={params} />
        <LensStudio intensity={params.env} />
        <Suspense fallback={null}>
          {params.model === 'dome' ? <DomeModel state={state} pigtail={params.cable} /> : <LensModel state={state} cable={params.cable} />}
          <Probe />
        </Suspense>
      </Canvas>
    </div>
  )
}
