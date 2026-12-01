import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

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
      // Container blocks
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          if (r === 1 && c === 0) continue
          ctx.fillRect(-12 + c * 6, -10 + r * 5, 4.5, 4)
        }
      }
      // Whale body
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

    // Draw actual tool logo on the left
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

function createSeamlessAlphaMap() {
  const size = 512
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, size, size)
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.46,
      size * 0.16,
      size * 0.5,
      size * 0.48,
      size * 0.48
    )
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.96)')
    grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.55)')
    grad.addColorStop(0.94, 'rgba(255, 255, 255, 0.1)')
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function createEyeOverlayTexture() {
  const size = 128
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, size, size)
    // Dark brown iris
    ctx.fillStyle = '#3b2113'
    ctx.beginPath()
    ctx.arc(64, 64, 46, 0, Math.PI * 2)
    ctx.fill()
    // Black pupil
    ctx.fillStyle = '#0c0b0c'
    ctx.beginPath()
    ctx.arc(64, 64, 24, 0, Math.PI * 2)
    ctx.fill()
    // Crisp white specular catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.beginPath()
    ctx.arc(78, 48, 10, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createScleraMaskTexture() {
  const size = 128
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62)
    grad.addColorStop(0, 'rgba(242, 236, 226, 0.98)')
    grad.addColorStop(0.68, 'rgba(235, 228, 217, 0.82)')
    grad.addColorStop(1, 'rgba(235, 228, 217, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

// Exact eye coordinates derived from avatar.jpg (896x1200) on 3.8-tall plane
const LEFT_EYE_BASE = new THREE.Vector3(-0.262, 0.876, 0.305)
const RIGHT_EYE_BASE = new THREE.Vector3(0.214, 0.861, 0.305)

export default function AvatarStage({
  slapRequest,
  clearSeq,
}: {
  slapRequest: SlapRequest | null
  clearSeq: number
}) {
  const { camera, size, scene } = useThree()
  const rootRef = useRef<THREE.Group>(null)
  const photoMeshRef = useRef<THREE.Mesh>(null)
  const leftIrisRef = useRef<THREE.Mesh>(null)
  const rightIrisRef = useRef<THREE.Mesh>(null)
  const stickerRefs = useRef<(THREE.Mesh | null)[]>([])
  const slappedRef = useRef<{ mesh: THREE.Mesh; parent: THREE.Object3D }[]>([])
  const raycaster = useMemo(() => new THREE.Raycaster(), [])

  const [photoGeo, setPhotoGeo] = useState<THREE.PlaneGeometry | null>(null)
  const [photoTex, setPhotoTex] = useState<THREE.Texture | null>(null)
  const alphaMap = useMemo(() => createSeamlessAlphaMap(), [])
  const eyeTex = useMemo(() => createEyeOverlayTexture(), [])
  const scleraTex = useMemo(() => createScleraMaskTexture(), [])

  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const currentCamPos = useRef(new THREE.Vector3(0, 0.35, 5.1))
  const currentLookAt = useRef(new THREE.Vector3(0, 0.15, 0))
  const currentCharX = useRef(0)

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const tex = new THREE.Texture(img)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.needsUpdate = true

      const aspect = img.naturalWidth / Math.max(img.naturalHeight, 1)
      const planeHeight = 3.8
      const planeWidth = planeHeight * aspect
      const geo = new THREE.PlaneGeometry(planeWidth, planeHeight, 24, 24)
      const posAttr = geo.attributes.position
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i)
        const y = posAttr.getY(i)
        const nx = x / (planeWidth * 0.5)
        const ny = y / (planeHeight * 0.5)
        const zBulge = Math.max(0, 1 - (nx * nx * 0.65 + ny * ny * 0.45)) * 0.28
        posAttr.setZ(i, zBulge)
      }
      geo.computeVertexNormals()

      setPhotoTex(tex)
      setPhotoGeo(geo)
    }
    img.src = `${import.meta.env.BASE_URL}images/avatar.jpg`
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.targetX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      pointer.current.targetY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    if (!slapRequest || !rootRef.current) return
    const tex = createStickerTexture(slapRequest.sticker)
    const geo = new THREE.PlaneGeometry(0.68, 0.38)
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.scale.set(0.01, 0.01, 0.01)

    const targetParent = rootRef.current
    scene.updateMatrixWorld(true)
    raycaster.setFromCamera(new THREE.Vector2(slapRequest.ndcX, slapRequest.ndcY), camera)
    const hits = photoMeshRef.current ? raycaster.intersectObject(photoMeshRef.current, false) : []

    if (hits.length > 0) {
      const hit = hits[0]
      const worldPos = hit.point.clone().add(new THREE.Vector3(0, 0, 0.08))
      const localPos = targetParent.worldToLocal(worldPos)
      mesh.position.copy(localPos)
    } else {
      const vec = new THREE.Vector3(slapRequest.ndcX, slapRequest.ndcY, 0.5)
      vec.unproject(camera)
      const dir = vec.sub(camera.position).normalize()
      const distance = (0.6 - camera.position.z) / dir.z
      const worldPos = camera.position.clone().add(dir.multiplyScalar(distance))
      const localPos = targetParent.worldToLocal(worldPos)
      mesh.position.copy(localPos)
    }
    mesh.rotation.z = (Math.random() - 0.5) * 0.45

    targetParent.add(mesh)
    slappedRef.current.push({ mesh, parent: targetParent })
    if (slappedRef.current.length > 20) {
      const oldest = slappedRef.current.shift()
      oldest?.parent.remove(oldest.mesh)
    }
  }, [slapRequest, camera, raycaster, scene])

  useEffect(() => {
    if (clearSeq === 0) return
    slappedRef.current.forEach((item) => item.parent.remove(item.mesh))
    slappedRef.current = []
  }, [clearSeq])

  const floatingTextures = useMemo(
    () => ORBIT_CONFIGS.map((cfg) => createStickerTexture(cfg.sticker)),
    []
  )

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime()
    const ptr = pointer.current
    ptr.x += (ptr.targetX - ptr.x) * 0.09
    ptr.y += (ptr.targetY - ptr.y) * 0.09

    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
    const scrollP = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
    const isDesktop = size.width >= 900

    let targetCam = new THREE.Vector3(0, 0.35, 5.1)
    let targetLook = new THREE.Vector3(0, 0.15, 0)
    let targetCharX = 0

    if (scrollP > 0.12 && scrollP < 0.62) {
      targetCam = new THREE.Vector3(-1.35, 0.45, 4.7)
      targetLook = new THREE.Vector3(-0.35, 0.2, 0)
      targetCharX = isDesktop ? -1.45 : 0
    } else if (scrollP >= 0.62) {
      targetCam = new THREE.Vector3(0, 0.35, 5.3)
      targetLook = new THREE.Vector3(0, 0.2, 0)
      targetCharX = 0
    }

    currentCamPos.current.lerp(targetCam, 0.055)
    currentLookAt.current.lerp(targetLook, 0.055)
    currentCharX.current += (targetCharX - currentCharX.current) * 0.055

    camera.position.copy(currentCamPos.current)
    camera.lookAt(currentLookAt.current)

    if (rootRef.current) {
      rootRef.current.position.x = currentCharX.current
      rootRef.current.position.y = Math.sin(elapsed * 1.6) * 0.035
      rootRef.current.rotation.y = ptr.x * 0.18
      rootRef.current.rotation.x = -ptr.y * 0.09
    }

    // Rotate / shift eyes smoothly toward cursor inside eye sockets
    const eyeDx = THREE.MathUtils.clamp(ptr.x * 0.042, -0.045, 0.045)
    const eyeDy = THREE.MathUtils.clamp(ptr.y * 0.024, -0.026, 0.026)
    if (leftIrisRef.current) {
      leftIrisRef.current.position.set(LEFT_EYE_BASE.x + eyeDx, LEFT_EYE_BASE.y + eyeDy, LEFT_EYE_BASE.z + 0.008)
    }
    if (rightIrisRef.current) {
      rightIrisRef.current.position.set(RIGHT_EYE_BASE.x + eyeDx, RIGHT_EYE_BASE.y + eyeDy, RIGHT_EYE_BASE.z + 0.008)
    }

    ORBIT_CONFIGS.forEach((cfg, idx) => {
      const m = stickerRefs.current[idx]
      if (!m) return
      m.position.y = cfg.pos[1] + Math.sin(elapsed * 1.9 + cfg.phase) * 0.065
      m.position.x = cfg.pos[0] + Math.cos(elapsed * 1.3 + cfg.phase) * 0.03 + ptr.x * 0.08
      m.rotation.z = cfg.rotZ + Math.sin(elapsed * 1.5 + cfg.phase) * 0.04
    })

    slappedRef.current.forEach((item) => {
      const s = item.mesh
      const sc = s.scale.x + (1 - s.scale.x) * 0.22
      s.scale.set(sc, sc, sc)
    })
  })

  return (
    <group ref={rootRef}>
      {photoGeo && photoTex && (
        <>
          <mesh ref={photoMeshRef} geometry={photoGeo} position={[0, 0.08, 0.05]}>
            <meshBasicMaterial
              map={photoTex}
              alphaMap={alphaMap}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Soft sclera masks + cursor-tracking irises */}
          <mesh position={[LEFT_EYE_BASE.x, LEFT_EYE_BASE.y, LEFT_EYE_BASE.z]}>
            <planeGeometry args={[0.16, 0.13]} />
            <meshBasicMaterial map={scleraTex} transparent depthWrite={false} />
          </mesh>
          <mesh position={[RIGHT_EYE_BASE.x, RIGHT_EYE_BASE.y, RIGHT_EYE_BASE.z]}>
            <planeGeometry args={[0.16, 0.13]} />
            <meshBasicMaterial map={scleraTex} transparent depthWrite={false} />
          </mesh>

          <mesh
            ref={leftIrisRef}
            position={[LEFT_EYE_BASE.x, LEFT_EYE_BASE.y, LEFT_EYE_BASE.z + 0.008]}
          >
            <planeGeometry args={[0.125, 0.125]} />
            <meshBasicMaterial map={eyeTex} transparent depthWrite={false} />
          </mesh>
          <mesh
            ref={rightIrisRef}
            position={[RIGHT_EYE_BASE.x, RIGHT_EYE_BASE.y, RIGHT_EYE_BASE.z + 0.008]}
          >
            <planeGeometry args={[0.125, 0.125]} />
            <meshBasicMaterial map={eyeTex} transparent depthWrite={false} />
          </mesh>
        </>
      )}

      {ORBIT_CONFIGS.map((cfg, idx) => (
        <mesh
          key={cfg.sticker.id}
          ref={(el) => {
            stickerRefs.current[idx] = el
          }}
          position={[...cfg.pos]}
          rotation={[0, 0, cfg.rotZ]}
        >
          <planeGeometry args={[0.86, 0.48]} />
          <meshBasicMaterial map={floatingTextures[idx]} transparent side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}
