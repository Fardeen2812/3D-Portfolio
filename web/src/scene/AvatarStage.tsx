import { useEffect, useMemo, useRef, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import usePortraitCamera from './usePortraitCamera'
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
  const { camera } = useThree()
  usePortraitCamera(reducedMotion)
  const figure = useRef<THREE.Group>(null)
  const placed = useRef<StickerMesh[]>([])
  const pointer = useRef<THREE.Vector2 | null>(null)
  const eyeCenter = useMemo(() => new THREE.Vector3(), [])
  const gaze = useRef(new THREE.Vector2())
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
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

  useEffect(() => () => {
    placed.current.forEach(disposeSticker)
    placed.current = []
  }, [])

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
    placed.current.forEach((mesh) => {
      mesh.scale.setScalar(reducedMotion ? 1 : THREE.MathUtils.lerp(mesh.scale.x, 1, 1 - Math.exp(-15 * delta)))
    })
  })

  return (
    <group ref={figure}>
      <Suspense fallback={null}>
        <AvatarBust gaze={gaze} />
      </Suspense>
    </group>
  )
}
