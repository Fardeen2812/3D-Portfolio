import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Env from './Env'

const MODEL_URL = `${import.meta.env.BASE_URL}models/me.glb`

export default function ModelBust() {
  const { scene } = useGLTF(MODEL_URL)
  const { camera, size } = useThree()
  const rootRef = useRef<THREE.Group>(null)

  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const currentCamPos = useRef(new THREE.Vector3(0, 0.2, 5.0))
  const currentLookAt = useRef(new THREE.Vector3(0, 0.05, 0))
  const currentCharX = useRef(0)

  // Clone scene and normalize bounding box so the model is centered and ~3.1 units tall
  const { clonedScene, normScale, centerOffset } = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.castShadow = true
        obj.receiveShadow = true
      }
    })
    const box = new THREE.Box3().setFromObject(clone)
    const boxSize = new THREE.Vector3()
    const boxCenter = new THREE.Vector3()
    box.getSize(boxSize)
    box.getCenter(boxCenter)
    const maxDim = Math.max(boxSize.y, boxSize.x, boxSize.z, 0.001)
    const s = 3.1 / maxDim
    return {
      clonedScene: clone,
      normScale: s,
      centerOffset: new THREE.Vector3(-boxCenter.x * s, -boxCenter.y * s, -boxCenter.z * s),
    }
  }, [scene])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.targetX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      pointer.current.targetY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime()
    const ptr = pointer.current
    ptr.x += (ptr.targetX - ptr.x) * 0.09
    ptr.y += (ptr.targetY - ptr.y) * 0.09

    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
    const scrollP = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
    const isDesktop = size.width >= 900

    let targetCam = new THREE.Vector3(0, 0.2, 5.0)
    let targetLook = new THREE.Vector3(0, 0.05, 0)
    let targetCharX = 0

    if (scrollP > 0.12 && scrollP < 0.72) {
      targetCam = new THREE.Vector3(-0.9, 0.3, 4.55)
      targetLook = new THREE.Vector3(-0.25, 0.1, 0)
      targetCharX = isDesktop ? -1.35 : 0
    } else if (scrollP >= 0.72) {
      targetCam = new THREE.Vector3(0, 0.25, 5.2)
      targetLook = new THREE.Vector3(0, 0.1, 0)
      targetCharX = 0
    }

    currentCamPos.current.lerp(targetCam, 0.06)
    currentLookAt.current.lerp(targetLook, 0.06)
    currentCharX.current += (targetCharX - currentCharX.current) * 0.06

    camera.position.copy(currentCamPos.current)
    camera.lookAt(currentLookAt.current)

    if (rootRef.current) {
      rootRef.current.position.x = currentCharX.current
      rootRef.current.position.y = Math.sin(elapsed * 1.5) * 0.03
      rootRef.current.rotation.y = ptr.x * 0.22
      rootRef.current.rotation.x = -ptr.y * 0.1
    }
  })

  return (
    <>
      <Env
        intensity={0.6}
        rotationX={0}
        rotationY={0}
        rotationZ={0}
        asBackground={false}
        bgIntensity={0}
        bgBlur={0}
      />
      <hemisphereLight args={[0xf7f6ef, 0x6f7761, 0.9]} position={[0, 8, 0]} />
      <directionalLight args={[0xfff6e8, 1.25]} position={[3.5, 5.5, 4.5]} castShadow />
      <directionalLight args={[0xd9e4ec, 0.6]} position={[-4.5, 2.5, 3.0]} />
      <directionalLight args={[0xf5f5f0, 0.7]} position={[0, 4, -4.5]} />

      <group ref={rootRef}>
        <primitive
          object={clonedScene}
          scale={normScale}
          position={[centerOffset.x, centerOffset.y, centerOffset.z]}
        />
      </group>
    </>
  )
}

useGLTF.preload(MODEL_URL)
