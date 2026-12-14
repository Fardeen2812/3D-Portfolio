import { useEffect, useMemo, useRef, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import usePortraitCamera from './usePortraitCamera'
import AvatarBust from './AvatarBust'

export default function AvatarStage({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree()
  usePortraitCamera(reducedMotion)
  const figure = useRef<THREE.Group>(null)
  const pointer = useRef<THREE.Vector2 | null>(null)
  const eyeCenter = useMemo(() => new THREE.Vector3(), [])
  const gaze = useRef(new THREE.Vector2())

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current ??= new THREE.Vector2()
      pointer.current.set(event.clientX / window.innerWidth * 2 - 1, 1 - event.clientY / window.innerHeight * 2)
    }
    const reset = () => { pointer.current = null }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    window.addEventListener('blur', reset)
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('blur', reset)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [])

  useFrame(({ clock }, delta) => {
    const bust = figure.current
    if (!bust) return
    const time = reducedMotion ? 0 : clock.elapsedTime
    eyeCenter.set(0, 0.55, 0.45).project(camera)
    const target = pointer.current
    const x = target ? Math.tanh((target.x - eyeCenter.x) * 2.4) : 0
    const y = target ? Math.tanh((target.y - eyeCenter.y) * 2.4) : 0
    const follow = 1 - Math.exp(-12 * delta)
    gaze.current.x = THREE.MathUtils.lerp(gaze.current.x, x, follow)
    gaze.current.y = THREE.MathUtils.lerp(gaze.current.y, y, follow)
    bust.position.y = Math.sin(time * 1.2) * 0.012
    const tilt = reducedMotion ? 0 : 1
    bust.rotation.set(-gaze.current.y * 0.04 * tilt, gaze.current.x * 0.075 * tilt, 0)

  })

  return (
    <group ref={figure}>
      <Suspense fallback={null}>
        <AvatarBust gaze={gaze} />
      </Suspense>
    </group>
  )
}
