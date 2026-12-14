import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { FOCUS_POINTS } from '../data/focusPoints'

// Orbit angle, camera distance, focus height and horizontal framing for each stop.
const shots = [
  [0, 7.65, 0.10, 0],
  [-0.48, 5.4, 0.55, 0.21],
  [0.06, 4.95, 0.68, 0.22],
  [0.31, 5.6, 0.45, 0.21],
  [-0.23, 5, 0.28, 0.22],
  [-0.51, 6.1, 0.35, 0.2],
  [0, 8, 0.15, 0],
]

export default function usePortraitCamera(reducedMotion: boolean) {
  const stops = useRef<number[]>([])
  const { camera, size } = useThree()
  const focus = useRef(new Vector3())

  useLayoutEffect(() => {
    const entries = FOCUS_POINTS.map((id) => document.querySelector(`[data-point="${id}"]`))
    const measure = () => {
      const positions = entries.map((entry, index) =>
        entry ? entry.getBoundingClientRect().top + window.scrollY - size.height * 0.3
          : size.height * (index + 1)
      )
      stops.current = [0, ...positions, positions[positions.length - 1] + size.height * 0.8]
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    measure()
    return () => observer.disconnect()
  }, [size.height, size.width])

  useFrame(() => {
    const anchors = stops.current
    if (!anchors.length) return
    const scroll = reducedMotion ? 0 : window.scrollY
    let index = 0
    while (index < shots.length - 2 && scroll > anchors[index + 1]) index++
    const progress = MathUtils.smoothstep(scroll, anchors[index], anchors[index + 1])
    const sample = (axis: number) => MathUtils.lerp(shots[index][axis], shots[index + 1][axis], progress)
    const aspect = size.width / size.height
    const narrow = size.width < 900
    const angle = sample(0) * (narrow ? 0.65 : 1)
    const distance = narrow ? Math.max(7.65, 3.62 / aspect) + (sample(1) - 7.65) * 0.35 : sample(1)
    const height = sample(2) + (narrow ? 0.13 : 0)
      - (size.height < 820 && !narrow ? 0.06 : 0)
    const offset = narrow ? 0 : sample(3) * distance * 0.42 * Math.min(aspect, 2.1)
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    focus.current.set(offset * cos, height, -offset * sin)
    camera.position.set(distance * sin, height + 0.1, distance * cos).add(focus.current)
    camera.lookAt(focus.current)
    camera.updateMatrixWorld()
  })
}
