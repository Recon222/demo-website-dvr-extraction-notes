'use client'

import { useEffect, useRef } from 'react'
import { createCameraScene, type CameraScene } from '@/components/showcase/camera/scene'

declare global {
  interface Window { bench?: CameraScene }
}

/** `?pan=40&tilt=50&ir=1&bg=transparent&w=560&h=520` sets the pose and the box. */
export default function Bench() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const value = (key: string, fallback: number) => Number(query.get(key) ?? fallback)
    const box = canvas.current!
    box.style.width = value('w', 560) + 'px'
    box.style.height = value('h', 520) + 'px'
    document.body.style.background = query.get('bg') ?? '#09090b'
    ;(window as unknown as { envTurn?: number }).envTurn = value('env', -90)
    let scene: CameraScene | undefined
    let gone = false
    void createCameraScene(box, () => {}).then(made => {
      if (gone) return made.dispose()
      scene = window.bench = made
      made.aim({ pan: value('pan', 0), tilt: value('tilt', 66), ir: value('ir', 0) }, true)
      document.documentElement.dataset.bench = 'ready'
    })
    return () => {
      gone = true
      scene?.dispose()
    }
  }, [])
  return <canvas ref={canvas} style={{ display: 'block', margin: '0 auto' }} />
}
