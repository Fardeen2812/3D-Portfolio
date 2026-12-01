import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export type AvatarMode = 'photo' | 'bust'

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

    ctx.fillStyle = sticker.accent
    ctx.beginPath()
    ctx.arc(46, 72, 10, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = sticker.fg
    ctx.font = 'bold 30px "JetBrains Mono", monospace'
    ctx.textBaseline = 'middle'
    ctx.fillText(sticker.label, 68, 64)

    ctx.fillStyle = sticker.accent
    ctx.font = '600 15px "JetBrains Mono", monospace'
    ctx.fillText(sticker.sub.toUpperCase(), 69, 94)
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
    // Ultra-soft elliptical feather so the avatar melts into the sage background with zero cutout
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

function makeDecalTexture(drawFn: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256)
    drawFn(ctx)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function makeEye(
  scleraMat: THREE.Material,
  irisMat: THREE.Material,
  pupilMat: THREE.Material,
  xPos: number
) {
  const socket = new THREE.Group()
  socket.position.set(xPos, 0.14, 0.61)

  const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 28), scleraMat)
  socket.add(eyeball)

  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 24), irisMat)
  iris.position.set(0, 0, 0.118)
  iris.scale.set(1, 1, 0.45)
  socket.add(iris)

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 20), pupilMat)
  pupil.position.set(0, 0, 0.135)
  pupil.scale.set(1, 1, 0.4)
  socket.add(pupil)

  const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), scleraMat)
  catchlight.position.set(0.028, 0.03, 0.146)
  socket.add(catchlight)

  return socket
}

export default function AvatarStage({
  mode,
  slapRequest,
  clearSeq,
}: {
  mode: AvatarMode
  slapRequest: SlapRequest | null
  clearSeq: number
}) {
  const { camera, size, scene } = useThree()
  const rootRef = useRef<THREE.Group>(null)
  const bustRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const stickerRefs = useRef<(THREE.Mesh | null)[]>([])
  const leftEyeRef = useRef<THREE.Group | null>(null)
  const rightEyeRef = useRef<THREE.Group | null>(null)
  const slappedRef = useRef<{ mesh: THREE.Mesh; parent: THREE.Object3D }[]>([])
  const raycaster = useMemo(() => new THREE.Raycaster(), [])

  const [photoGeo, setPhotoGeo] = useState<THREE.PlaneGeometry | null>(null)
  const [photoTex, setPhotoTex] = useState<THREE.Texture | null>(null)
  const alphaMap = useMemo(() => createSeamlessAlphaMap(), [])

  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const currentCamPos = useRef(new THREE.Vector3(0, 0.35, 5.1))
  const currentLookAt = useRef(new THREE.Vector3(0, 0.15, 0))
  const currentCharX = useRef(0)

  // Load clean avatar.jpg into a subtly curved 2.5D portrait mesh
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

  // Handle slapping a sticker onto the 3D Bust
  useEffect(() => {
    if (!slapRequest || !bustRef.current || !headRef.current || !rootRef.current) return
    const tex = createStickerTexture(slapRequest.sticker)
    const geo = new THREE.PlaneGeometry(0.44, 0.25)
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
    mesh.userData = { targetScale: 1 }

    scene.updateMatrixWorld(true)
    raycaster.setFromCamera(new THREE.Vector2(slapRequest.ndcX, slapRequest.ndcY), camera)
    const hits = raycaster.intersectObjects(bustRef.current.children, true)

    let targetParent: THREE.Object3D = rootRef.current
    if (hits.length > 0) {
      const hit = hits[0]
      let curr: THREE.Object3D | null = hit.object
      let onHead = false
      while (curr) {
        if (curr === headRef.current) {
          onHead = true
          break
        }
        curr = curr.parent
      }
      targetParent = onHead ? headRef.current : bustRef.current

      const worldNormal = new THREE.Vector3(0, 0, 1)
      if (hit.face) {
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld)
        worldNormal.copy(hit.face.normal).applyMatrix3(normalMatrix).normalize()
      }
      const worldPos = hit.point.clone().addScaledVector(worldNormal, 0.03)
      const worldLookTarget = worldPos.clone().add(worldNormal)

      const localPos = targetParent.worldToLocal(worldPos.clone())
      const localLookTarget = targetParent.worldToLocal(worldLookTarget.clone())
      mesh.position.copy(localPos)
      mesh.lookAt(localLookTarget)
      mesh.rotateZ((Math.random() - 0.5) * 0.45)
    } else {
      mesh.geometry.dispose()
      mesh.geometry = new THREE.PlaneGeometry(0.76, 0.43)
      const vec = new THREE.Vector3(slapRequest.ndcX, slapRequest.ndcY, 0.5)
      vec.unproject(camera)
      const dir = vec.sub(camera.position).normalize()
      const distance = (1.05 - camera.position.z) / dir.z
      const worldPos = camera.position.clone().add(dir.multiplyScalar(distance))
      const localPos = targetParent.worldToLocal(worldPos)
      mesh.position.copy(localPos)
      mesh.rotation.z = (Math.random() - 0.5) * 0.45
    }

    targetParent.add(mesh)
    slappedRef.current.push({ mesh, parent: targetParent })
    if (slappedRef.current.length > 20) {
      const oldest = slappedRef.current.shift()
      oldest?.parent.remove(oldest.mesh)
    }
  }, [slapRequest, camera, raycaster, scene])

  // Clear all slapped stickers
  useEffect(() => {
    if (clearSeq === 0) return
    slappedRef.current.forEach((item) => item.parent.remove(item.mesh))
    slappedRef.current = []
  }, [clearSeq])

  const floatingTextures = useMemo(
    () => ORBIT_CONFIGS.map((cfg) => createStickerTexture(cfg.sticker)),
    []
  )

  const bust = useMemo(() => {
    const mats = {
      skinMat: new THREE.MeshStandardMaterial({ color: 0xd89674, roughness: 0.72, metalness: 0.03 }),
      hairBeardMat: new THREE.MeshStandardMaterial({ color: 0x202124, roughness: 0.82, metalness: 0.04 }),
      fadeMat: new THREE.MeshStandardMaterial({ color: 0x3a3b3f, roughness: 0.85, metalness: 0.02 }),
      blazerMat: new THREE.MeshStandardMaterial({ color: 0x28364b, roughness: 0.76, metalness: 0.05 }),
      turtleneckMat: new THREE.MeshStandardMaterial({ color: 0xe3decb, roughness: 0.88, metalness: 0.02 }),
      scleraMat: new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.25, metalness: 0.02 }),
      irisMat: new THREE.MeshStandardMaterial({ color: 0x452917, roughness: 0.2 }),
      pupilMat: new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.1 }),
      lipMat: new THREE.MeshStandardMaterial({ color: 0xb9685c, roughness: 0.55 }),
    }

    const noseCloud = makeDecalTexture((ctx) => {
      ctx.fillStyle = '#FFFFFF'
      ctx.strokeStyle = '#24271f'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.arc(84, 145, 36, 0, Math.PI * 2)
      ctx.arc(128, 118, 44, 0, Math.PI * 2)
      ctx.arc(172, 145, 36, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillRect(84, 132, 88, 48)
      ctx.fillStyle = '#24271f'
      ctx.beginPath()
      ctx.arc(110, 142, 5, 0, Math.PI * 2)
      ctx.arc(146, 142, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.lineWidth = 4.5
      ctx.beginPath()
      ctx.arc(128, 146, 10, 0.15 * Math.PI, 0.85 * Math.PI)
      ctx.stroke()
    })

    const awsForehead = makeDecalTexture((ctx) => {
      roundRect(ctx, 24, 58, 208, 128, 36)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.fillStyle = '#232F3E'
      ctx.font = 'bold 68px sans-serif'
      ctx.fillText('aws', 56, 134)
      ctx.strokeStyle = '#FF9900'
      ctx.lineWidth = 10
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(128, 132, 54, 0.18 * Math.PI, 0.82 * Math.PI)
      ctx.stroke()
    })

    const k8sForehead = makeDecalTexture((ctx) => {
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2
        const x = 128 + Math.cos(a) * 102
        const y = 128 + Math.sin(a) * 102
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#326CE5'
      ctx.beginPath()
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2
        const x = 128 + Math.cos(a) * 86
        const y = 128 + Math.sin(a) * 86
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.arc(128, 128, 36, 0, Math.PI * 2)
      ctx.stroke()
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2
        ctx.beginPath()
        ctx.moveTo(128, 128)
        ctx.lineTo(128 + Math.cos(a) * 58, 128 + Math.sin(a) * 58)
        ctx.stroke()
      }
    })

    const iLoveAws = makeDecalTexture((ctx) => {
      roundRect(ctx, 12, 66, 232, 114, 32)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.fillStyle = '#232F3E'
      ctx.font = 'bold 54px sans-serif'
      ctx.fillText('I', 32, 142)
      ctx.fillText('AWS', 124, 142)
      ctx.fillStyle = '#E11D48'
      ctx.beginPath()
      ctx.arc(76, 114, 15, 0, Math.PI * 2)
      ctx.arc(100, 114, 15, 0, Math.PI * 2)
      ctx.lineTo(88, 146)
      ctx.fill()
    })

    const tfSticker = makeDecalTexture((ctx) => {
      roundRect(ctx, 36, 20, 184, 216, 30)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.fillStyle = '#7B42BC'
      ctx.fillRect(72, 48, 42, 46)
      ctx.fillRect(124, 72, 42, 46)
      ctx.fillRect(124, 126, 42, 46)
      ctx.fillStyle = '#24271f'
      ctx.font = 'bold 28px sans-serif'
      ctx.fillText('terraform', 64, 208)
    })

    const azureSticker = makeDecalTexture((ctx) => {
      roundRect(ctx, 42, 34, 172, 188, 30)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.fillStyle = '#0078D4'
      ctx.beginPath()
      ctx.moveTo(126, 56)
      ctx.lineTo(184, 194)
      ctx.lineTo(142, 194)
      ctx.lineTo(114, 122)
      ctx.lineTo(74, 194)
      ctx.closePath()
      ctx.fill()
    })

    const devopsInfinity = makeDecalTexture((ctx) => {
      roundRect(ctx, 18, 42, 220, 172, 34)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.strokeStyle = '#0EA5E9'
      ctx.lineWidth = 18
      ctx.beginPath()
      ctx.arc(88, 108, 34, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#10B981'
      ctx.beginPath()
      ctx.arc(168, 108, 34, 0, Math.PI * 2)
      ctx.stroke()
      roundRect(ctx, 42, 148, 172, 44, 10)
      ctx.fillStyle = '#F3F4F6'
      ctx.fill()
      ctx.fillStyle = '#24271f'
      ctx.font = 'bold 30px monospace'
      ctx.fillText('DEVOPS', 72, 180)
    })

    const tealCloud = makeDecalTexture((ctx) => {
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(128, 128, 96, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#2DD4BF'
      ctx.beginPath()
      ctx.arc(96, 138, 34, 0, Math.PI * 2)
      ctx.arc(130, 114, 42, 0, Math.PI * 2)
      ctx.arc(162, 138, 34, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(96, 128, 66, 44)
      ctx.fillStyle = '#24271f'
      ctx.fillRect(122, 118, 12, 34)
    })

    const jenkinsBadge = makeDecalTexture((ctx) => {
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(128, 128, 98, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#D33833'
      ctx.beginPath()
      ctx.arc(128, 128, 82, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FDE68A'
      ctx.beginPath()
      ctx.arc(128, 116, 42, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#1F2937'
      ctx.fillRect(98, 158, 60, 34)
      ctx.fillStyle = '#DC2626'
      ctx.beginPath()
      ctx.arc(128, 162, 12, 0, Math.PI * 2)
      ctx.fill()
    })

    return {
      ...mats,
      decals: [
        { tex: noseCloud, args: [0.36, 0.26] as const, pos: [0, -0.02, 0.885] as const, rot: [0, 0, 0] as const },
        { tex: awsForehead, args: [0.25, 0.18] as const, pos: [-0.34, 0.49, 0.61] as const, rot: [-0.22, -0.38, 0.18] as const },
        { tex: k8sForehead, args: [0.24, 0.24] as const, pos: [0.32, 0.49, 0.62] as const, rot: [-0.22, 0.36, -0.14] as const },
        { tex: iLoveAws, args: [0.34, 0.19] as const, pos: [0.39, -0.05, 0.62] as const, rot: [0.04, 0.56, 0.04] as const },
        { tex: tfSticker, args: [0.22, 0.25] as const, pos: [0.46, -0.26, 0.52] as const, rot: [0.1, 0.72, -0.05] as const },
        { tex: azureSticker, args: [0.19, 0.21] as const, pos: [0.41, -0.49, 0.52] as const, rot: [0.18, 0.68, 0.12] as const },
        { tex: devopsInfinity, args: [0.28, 0.22] as const, pos: [-0.43, -0.22, 0.54] as const, rot: [0.08, -0.68, 0.08] as const },
        { tex: tealCloud, args: [0.21, 0.21] as const, pos: [-0.42, -0.02, 0.57] as const, rot: [0.02, -0.64, -0.06] as const },
        { tex: jenkinsBadge, args: [0.19, 0.19] as const, pos: [0.55, 0.12, 0.42] as const, rot: [0, 0.88, -0.1] as const },
      ],
    }
  }, [])

  useEffect(() => {
    const head = headRef.current
    if (!head) return
    const leftEye = makeEye(bust.scleraMat, bust.irisMat, bust.pupilMat, -0.26)
    const rightEye = makeEye(bust.scleraMat, bust.irisMat, bust.pupilMat, 0.26)
    head.add(leftEye)
    head.add(rightEye)
    leftEyeRef.current = leftEye
    rightEyeRef.current = rightEye
    return () => {
      head.remove(leftEye)
      head.remove(rightEye)
    }
  }, [bust.scleraMat, bust.irisMat, bust.pupilMat])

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

    const isPhoto = mode === 'photo'
    if (rootRef.current) {
      rootRef.current.position.x = currentCharX.current
      rootRef.current.position.y = Math.sin(elapsed * 1.6) * 0.035
      rootRef.current.rotation.y = ptr.x * (isPhoto ? 0.22 : 0.12)
      rootRef.current.rotation.x = -ptr.y * (isPhoto ? 0.12 : 0.05)
    }

    if (!isPhoto && headRef.current) {
      headRef.current.rotation.y = ptr.x * 0.24
      headRef.current.rotation.x = -ptr.y * 0.16
      if (leftEyeRef.current && rightEyeRef.current) {
        const eyeYaw = THREE.MathUtils.clamp(ptr.x * 0.45, -0.45, 0.45)
        const eyePitch = THREE.MathUtils.clamp(-ptr.y * 0.35, -0.35, 0.35)
        leftEyeRef.current.rotation.set(eyePitch, eyeYaw, 0)
        rightEyeRef.current.rotation.set(eyePitch, eyeYaw, 0)
      }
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
    <>
      <hemisphereLight args={[0xf7f6ef, 0x6f7761, 0.9]} position={[0, 8, 0]} />
      <directionalLight args={[0xfff6e8, 1.15]} position={[3.5, 5.5, 4.5]} castShadow />
      <directionalLight args={[0xd9e4ec, 0.55]} position={[-4.5, 2.5, 3.0]} />
      <directionalLight args={[0xf5f5f0, 0.65]} position={[0, 4, -4.5]} />

      <group ref={rootRef}>
        {mode === 'photo' && photoGeo && photoTex && (
          <mesh geometry={photoGeo} position={[0, 0.08, 0.05]}>
            <meshBasicMaterial
              map={photoTex}
              alphaMap={alphaMap}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        <group ref={bustRef} visible={mode === 'bust'}>
          <group position={[0, -1.25, 0]}>
            <mesh material={bust.blazerMat} position={[0, -0.16, 0]} scale={[1.28, 0.86, 0.72]} castShadow receiveShadow>
              <sphereGeometry args={[1.22, 36, 28]} />
            </mesh>
            <mesh material={bust.turtleneckMat} position={[0, 0.26, 0.14]}>
              <cylinderGeometry args={[0.41, 0.55, 0.98, 28]} />
            </mesh>
            <mesh material={bust.turtleneckMat} position={[0, 0.71, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.36, 0.115, 18, 32]} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                material={bust.blazerMat}
                position={[side * 0.45, 0.24, 0.44]}
                rotation={[0, side * 0.26, side * -0.22]}
              >
                <boxGeometry args={[0.3, 1.0, 0.15]} />
              </mesh>
            ))}
            <mesh material={bust.skinMat} position={[0, 0.86, 0.02]}>
              <cylinderGeometry args={[0.3, 0.34, 0.58, 24]} />
            </mesh>
          </group>

          <group ref={headRef} position={[0, 0.36, 0.05]}>
            <mesh material={bust.skinMat} scale={[0.91, 1.18, 0.96]} castShadow receiveShadow>
              <sphereGeometry args={[0.76, 44, 38]} />
            </mesh>
            <mesh material={bust.fadeMat} position={[0, 0.04, -0.04]} rotation={[-0.18, 0, 0]} scale={[0.92, 1.16, 0.97]}>
              <sphereGeometry args={[0.768, 36, 32, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                material={bust.skinMat}
                position={[side * 0.71, -0.03, -0.04]}
                rotation={[0, 0, side * -0.12]}
                scale={[0.55, 1.08, 0.72]}
              >
                <sphereGeometry args={[0.185, 22, 22]} />
              </mesh>
            ))}
            <mesh material={bust.skinMat} position={[0, -0.05, 0.72]} scale={[1.02, 1.08, 1.12]}>
              <sphereGeometry args={[0.155, 24, 24]} />
            </mesh>

            <mesh material={bust.hairBeardMat} position={[0.02, 0.24, -0.02]} rotation={[-0.15, 0, -0.08]} scale={[0.95, 1.08, 0.98]}>
              <sphereGeometry args={[0.78, 36, 32, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                material={bust.hairBeardMat}
                position={[-0.06 + i * 0.025, 0.84 - i * 0.055, 0.34 - i * 0.15]}
                rotation={[0, 0.28, Math.PI / 2 - 0.26]}
                scale={[1.18, 0.82, 0.9]}
              >
                <cylinderGeometry args={[0.135, 0.145, 0.84, 18]} />
              </mesh>
            ))}
            <mesh material={bust.hairBeardMat} position={[0.56, 0.56, 0.12]} scale={[0.95, 0.85, 1.25]}>
              <sphereGeometry args={[0.24, 20, 20]} />
            </mesh>

            <mesh material={bust.hairBeardMat} position={[0, -0.05, 0.02]} scale={[0.94, 1.16, 1.01]}>
              <sphereGeometry args={[0.765, 38, 30, 0, Math.PI * 2, Math.PI * 0.49, Math.PI * 0.51]} />
            </mesh>
            <mesh material={bust.hairBeardMat} position={[0, -0.49, 0.67]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.085, 0.13, 14]} />
            </mesh>
            <mesh material={bust.hairBeardMat} position={[0, -0.34, 0.67]} rotation={[0, 0, 0.16]}>
              <torusGeometry args={[0.24, 0.058, 16, 28, Math.PI * 0.92]} />
            </mesh>
            <group position={[0.01, -0.34, 0.69]} rotation={[0, 0, 0.14]}>
              <mesh material={bust.lipMat}>
                <boxGeometry args={[0.34, 0.14, 0.07]} />
              </mesh>
              <mesh material={bust.scleraMat} position={[0, 0, 0.008]}>
                <boxGeometry args={[0.29, 0.105, 0.08]} />
              </mesh>
              <mesh material={bust.lipMat} position={[0, 0, 0.01]}>
                <boxGeometry args={[0.295, 0.01, 0.086]} />
              </mesh>
            </group>

            <mesh material={bust.hairBeardMat} position={[-0.26, 0.33, 0.66]} rotation={[0, -0.22, -0.14]}>
              <boxGeometry args={[0.29, 0.072, 0.075]} />
            </mesh>
            <mesh material={bust.hairBeardMat} position={[0.26, 0.32, 0.66]} rotation={[0, 0.22, 0.18]}>
              <boxGeometry args={[0.29, 0.072, 0.075]} />
            </mesh>

            {bust.decals.map((d, i) => (
              <mesh key={i} position={[...d.pos]} rotation={[...d.rot]}>
                <planeGeometry args={[...d.args]} />
                <meshBasicMaterial
                  map={d.tex}
                  transparent
                  depthWrite={false}
                  polygonOffset
                  polygonOffsetFactor={-2}
                />
              </mesh>
            ))}
          </group>
        </group>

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
    </>
  )
}
