import { useEffect, useMemo, useRef, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import AvatarBust from './AvatarBust'

export interface StickerDef {
  id: string
  label: string
  sub: string
  bg: string
  fg: string
  accent: string
  rot: number
}

export const DEVOPS_STICKERS: StickerDef[] = [
  { id: 'aws', label: 'AWS', sub: 'Cloud', bg: '#232F3E', fg: '#FF9900', accent: '#FFFFFF', rot: -4 },
  { id: 'k8s', label: 'K8s', sub: 'AKS / EKS', bg: '#326CE5', fg: '#FFFFFF', accent: '#93C5FD', rot: 3 },
  { id: 'terraform', label: 'Terraform', sub: 'IaC', bg: '#7B42BC', fg: '#FFFFFF', accent: '#D8B4FE', rot: -3 },
  { id: 'docker', label: 'Docker', sub: 'Containers', bg: '#2496ED', fg: '#FFFFFF', accent: '#BAE6FD', rot: 4 },
  { id: 'jenkins', label: 'Jenkins', sub: 'CI/CD', bg: '#D33833', fg: '#FFFFFF', accent: '#FDE68A', rot: -2 },
  { id: 'azure', label: 'Azure', sub: 'Cloud', bg: '#0078D4', fg: '#FFFFFF', accent: '#7DD3FC', rot: 3 },
  { id: 'prometheus', label: 'Prometheus', sub: 'Observability', bg: '#E6522C', fg: '#FFFFFF', accent: '#FED7AA', rot: -4 },
  { id: 'argocd', label: 'ArgoCD', sub: 'GitOps', bg: '#EF7B4D', fg: '#FFFFFF', accent: '#FEF08A', rot: 2 },
  { id: 'ansible', label: 'Ansible', sub: 'Automation', bg: '#1A1A1A', fg: '#FFFFFF', accent: '#EE0000', rot: -3 },
  { id: 'splunk', label: 'Splunk', sub: 'Logs / SIEM', bg: '#1E293B', fg: '#65A637', accent: '#FFFFFF', rot: 3 },
  { id: 'servicenow', label: 'ServiceNow', sub: 'ITSM / ICC', bg: '#293E40', fg: '#81B5A1', accent: '#FFFFFF', rot: -2 },
]

const ORBIT_CONFIGS = [
  { sticker: DEVOPS_STICKERS[0], pos: [-1.52, 0.95, 0.35] as const, rotZ: 0.18, phase: 0.0 },
  { sticker: DEVOPS_STICKERS[1], pos: [1.52, 1.0, 0.25] as const, rotZ: -0.16, phase: 1.1 },
  { sticker: DEVOPS_STICKERS[2], pos: [1.68, 0.15, 0.45] as const, rotZ: 0.12, phase: 2.2 },
  { sticker: DEVOPS_STICKERS[3], pos: [-1.66, 0.1, 0.4] as const, rotZ: -0.14, phase: 3.1 },
  { sticker: DEVOPS_STICKERS[4], pos: [1.42, -0.7, 0.55] as const, rotZ: -0.2, phase: 4.0 },
  { sticker: DEVOPS_STICKERS[5], pos: [-1.4, -0.72, 0.5] as const, rotZ: 0.15, phase: 5.0 },
  { sticker: DEVOPS_STICKERS[6], pos: [0.98, 1.45, -0.25] as const, rotZ: -0.1, phase: 1.7 },
  { sticker: DEVOPS_STICKERS[7], pos: [-0.98, 1.42, -0.2] as const, rotZ: 0.14, phase: 2.8 },
]

export interface SlapRequest {
  sticker: StickerDef
  ndcX: number
  ndcY: number
  seq: number
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawToolLogo(ctx: CanvasRenderingContext2D, id: string, cx: number, cy: number) {
  ctx.save()
  ctx.translate(cx, cy)

  switch (id) {
    case 'aws': {
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 17px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('aws', 0, -4)
      ctx.strokeStyle = '#FF9900'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(0, -1, 13, 0.18 * Math.PI, 0.82 * Math.PI)
      ctx.stroke()
      ctx.fillStyle = '#FF9900'
      ctx.beginPath()
      ctx.moveTo(10, 6)
      ctx.lineTo(15, 7)
      ctx.lineTo(12, 12)
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'k8s': {
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2
        const x = Math.cos(a) * 16
        const y = Math.sin(a) * 16
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#326CE5'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.arc(0, 0, 7, 0, Math.PI * 2)
      ctx.stroke()
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12)
        ctx.stroke()
      }
      break
    }
    case 'terraform': {
      ctx.fillStyle = '#D8B4FE'
      ctx.beginPath()
      ctx.moveTo(-12, -14)
      ctx.lineTo(-2, -9)
      ctx.lineTo(-2, 1)
      ctx.lineTo(-12, -4)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.moveTo(0, -8)
      ctx.lineTo(10, -3)
      ctx.lineTo(10, 7)
      ctx.lineTo(0, 2)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(0, 4)
      ctx.lineTo(10, 9)
      ctx.lineTo(10, 18)
      ctx.lineTo(0, 13)
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'azure': {
      ctx.fillStyle = '#7DD3FC'
      ctx.beginPath()
      ctx.moveTo(-14, 12)
      ctx.lineTo(-2, -14)
      ctx.lineTo(5, -14)
      ctx.lineTo(-4, 12)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.moveTo(-1, -4)
      ctx.lineTo(6, -14)
      ctx.lineTo(15, 12)
      ctx.lineTo(2, 12)
      ctx.lineTo(6, 5)
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'docker': {
      ctx.fillStyle = '#FFFFFF'
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          if (r === 1 && c === 0) continue
          ctx.fillRect(-12 + c * 6, -10 + r * 5, 4.5, 4)
        }
      }
      ctx.beginPath()
      ctx.moveTo(-16, 1)
      ctx.lineTo(13, 1)
      ctx.quadraticCurveTo(15, 12, 0, 13)
      ctx.quadraticCurveTo(-15, 13, -16, 1)
      ctx.fill()
      break
    }
    case 'jenkins': {
      ctx.fillStyle = '#FDE68A'
      ctx.beginPath()
      ctx.arc(0, -2, 11, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#1F2937'
      ctx.fillRect(-8, 8, 16, 7)
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(-4, -3, 2, 0, Math.PI * 2)
      ctx.arc(4, -3, 2, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'prometheus': {
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.arc(0, 0, 13, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#FED7AA'
      ctx.beginPath()
      ctx.moveTo(0, -10)
      ctx.quadraticCurveTo(8, -1, 4, 6)
      ctx.lineTo(-4, 6)
      ctx.quadraticCurveTo(-8, -1, 0, -10)
      ctx.fill()
      ctx.fillRect(-6, 8, 12, 2.5)
      break
    }
    case 'argocd': {
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(0, 0, 12, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#FEF08A'
      ctx.beginPath()
      ctx.arc(0, -2, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(-6, 5, 12, 3)
      break
    }
    default: {
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 16px "JetBrains Mono", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(id.slice(0, 2).toUpperCase(), 0, 0)
    }
  }

  ctx.restore()
}

function createStickerTexture(sticker: StickerDef) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 144
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 144)
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 5
    roundRect(ctx, 14, 16, 228, 112, 28)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.restore()

    roundRect(ctx, 22, 24, 212, 96, 22)
    ctx.fillStyle = sticker.bg
    ctx.fill()

    drawToolLogo(ctx, sticker.id, 52, 72)

    ctx.fillStyle = sticker.fg
    ctx.font = 'bold 26px "JetBrains Mono", monospace'
    ctx.textBaseline = 'middle'
    ctx.fillText(sticker.label, 80, 62)

    ctx.fillStyle = sticker.accent
    ctx.font = '600 13px "JetBrains Mono", monospace'
    ctx.fillText(sticker.sub.toUpperCase(), 81, 92)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

type StickerMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>

function disposeSticker(mesh: StickerMesh) {
  mesh.removeFromParent()
  mesh.geometry.dispose()
  mesh.material.map?.dispose()
  mesh.material.dispose()
}

export default function AvatarStage({ slapRequest, clearSeq, reducedMotion }: {
  slapRequest: SlapRequest | null
  clearSeq: number
  reducedMotion: boolean
}) {
  const { camera, size } = useThree()
  const root = useRef<THREE.Group>(null)
  const figure = useRef<THREE.Group>(null)
  const orbit = useRef<THREE.Group>(null)
  const floating = useRef<(THREE.Mesh | null)[]>([])
  const placed = useRef<StickerMesh[]>([])
  const pointer = useRef({ x: 0, y: 0 })
  const gaze = useRef({ x: 0, y: 0 })
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const floatingTextures = useMemo(
    () => ORBIT_CONFIGS.map(({ sticker }) => createStickerTexture(sticker)), []
  )

  useEffect(() => {
    if (reducedMotion) return
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.current.x = event.clientX / window.innerWidth * 2 - 1
      pointer.current.y = 1 - event.clientY / window.innerHeight * 2
    }
    const reset = () => { pointer.current = { x: 0, y: 0 } }

    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [reducedMotion])

  useEffect(() => () => {
    floatingTextures.forEach((texture) => texture.dispose())
    placed.current.forEach(disposeSticker)
    placed.current = []
  }, [floatingTextures])

  useEffect(() => {
    const bust = figure.current
    if (!slapRequest || !bust) return
    bust.updateWorldMatrix(true, true)
    camera.updateMatrixWorld()
    raycaster.setFromCamera(new THREE.Vector2(slapRequest.ndcX, slapRequest.ndcY), camera)
    // Center a sticker on the chest when the pointer misses the bust.
    const hit = raycaster.intersectObject(bust, true)[0]
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.41, 0.23),
      new THREE.MeshBasicMaterial({
        map: createStickerTexture(slapRequest.sticker),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    )

    if (hit?.face) {
      const worldNormal = hit.face.normal.clone()
        .applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld))
      const worldRotation = bust.getWorldQuaternion(new THREE.Quaternion())
      const localNormal = worldNormal.applyQuaternion(worldRotation.invert())
      mesh.position.copy(bust.worldToLocal(hit.point.clone())).addScaledVector(localNormal, 0.055)
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), localNormal)
    } else {
      mesh.position.set(
        THREE.MathUtils.clamp(slapRequest.ndcX * 0.8, -0.35, 0.35),
        -1.07 - (slapRequest.seq % 4) * 0.11,
        0.61 + (slapRequest.seq % 4) * 0.015,
      )
    }
    mesh.rotateZ(slapRequest.sticker.rot * Math.PI / 180)
    mesh.scale.setScalar(0.15)
    bust.add(mesh)
    placed.current.push(mesh)
    if (placed.current.length > 20) disposeSticker(placed.current.shift()!)
  }, [slapRequest, camera, raycaster])

  useEffect(() => {
    if (clearSeq === 0) return
    placed.current.forEach(disposeSticker)
    placed.current = []
  }, [clearSeq])

  useFrame(({ clock }, delta) => {
    const stage = root.current
    const bust = figure.current
    if (!stage || !bust) return
    const time = reducedMotion ? 0 : clock.elapsedTime
    const scroll = window.scrollY / Math.max(size.height, 1)
    const desktop = size.width >= 900
    const turn = reducedMotion ? 0 : THREE.MathUtils.smoothstep(scroll, 0.18, 1.32)
    const x = reducedMotion ? 0 : pointer.current.x
    const y = reducedMotion ? 0 : pointer.current.y
    const follow = 1 - Math.exp(-7 * delta)
    const aspect = size.width / Math.max(size.height, 1)

    gaze.current.x = THREE.MathUtils.lerp(gaze.current.x, x, follow)
    gaze.current.y = THREE.MathUtils.lerp(gaze.current.y, y, follow)
    stage.position.x = THREE.MathUtils.lerp(stage.position.x, desktop ? -1.18 * turn : 0, follow)
    stage.position.y = (desktop ? 0.24 : 0.43) + Math.sin(time * 1.6) * 0.028
    stage.scale.setScalar(THREE.MathUtils.clamp(aspect / 0.67, 0.73, 0.96))
    bust.rotation.set(-gaze.current.y * 0.14, -0.46 + gaze.current.x * 0.46 + turn * 0.32, 0)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.65 - (desktop ? 0.42 : 0.2) * turn, follow)

    if (orbit.current) orbit.current.rotation.y = gaze.current.x * 0.16 + turn * 0.3
    floating.current.forEach((mesh, index) => {
      if (!mesh) return
      const { pos, phase, rotZ } = ORBIT_CONFIGS[index]
      const mobile = aspect < 0.85
      mesh.position.set(
        pos[0] * (mobile ? 0.58 : 1) + Math.sin(time * 0.75 + phase) * 0.15,
        pos[1] + Math.sin(time * 1.25 + phase) * 0.09,
        pos[2] + Math.cos(time * 0.75 + phase) * 0.18,
      )
      mesh.rotation.set(0, -mesh.position.x * 0.16, rotZ)
      mesh.scale.setScalar(mobile ? 0.57 : 1)
    })
    placed.current.forEach((mesh) => {
      mesh.scale.setScalar(reducedMotion ? 1 : THREE.MathUtils.lerp(mesh.scale.x, 1, 1 - Math.exp(-15 * delta)))
    })
  })

  return (
    <>
      <hemisphereLight args={['#e4edff', '#786266', 1.75]} />
      <directionalLight position={[3, 4, 5]} color="#ffd7b5" intensity={2.25} />
      <directionalLight position={[-3, 2, 4]} color="#c5ddff" intensity={1.15} />
      <directionalLight position={[-3, 1, -3]} color="#87c9ff" intensity={2.1} />
      <group ref={root}>
        <group ref={figure}>
          <Suspense fallback={null}>
            <AvatarBust />
          </Suspense>
        </group>
        <group ref={orbit}>
          {ORBIT_CONFIGS.map(({ sticker, pos, rotZ }, index) => (
            <mesh key={sticker.id} ref={(mesh) => { floating.current[index] = mesh }}
              position={[...pos]} rotation={[0, 0, rotZ]}>
              <planeGeometry args={[0.69, 0.385]} />
              <meshBasicMaterial map={floatingTextures[index]} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  )
}
