import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import AvatarStage, {
  DEVOPS_STICKERS,
  type AvatarMode,
  type SlapRequest,
  type StickerDef,
} from './scene/AvatarStage'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import StickerWall from './ui/StickerWall'
import Contact from './ui/Contact'

const COPY = {
  title: 'About Fardeen',
  paragraphs: [
    "I'm Fardeen — a DevOps & SRE engineer with 2.5+ years of experience designing scalable AWS and Azure infrastructure. I spend my days building automated CI/CD pipelines with Jenkins and ArgoCD, driving GitOps workflows, and improving reliability through Terraform and observability.",
  ],
}

function Hero({ cueOpacity }: { cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = COPY
  const aboutRef = useRef(null)
  // Start fade early when top of about hits 60% viewport height
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start 0.6', 'start start'],
  })
  const blur = useTransform(scrollYProgress, [0, 0.5], ['blur(0px)', 'blur(16px)'])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  // Parallax: title rises faster with expanding letter-spacing; body rises slower
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -96])
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -52])
  const titleSpacing = useTransform(scrollYProgress, [0, 1], ['0.01em', '0.42em'])
  return (
    <section className="hero">
      <motion.div
        className="about"
        lang="en"
        ref={aboutRef}
        style={{ filter: blur, opacity }}
      >
        {/* Keep entrance animation on inner wrapper so it doesn't override scroll opacity */}
        <div className="about-intro">
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {title}
          </motion.h1>
          {paragraphs.map((p, i) => (
            <motion.p key={i} className="about-body" style={{ y: bodyY }}>
              {p}
            </motion.p>
          ))}
        </div>
      </motion.div>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">SCROLL</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

export default function App() {
  const [avatarMode, setAvatarMode] = useState<AvatarMode>('photo')
  const [stickerMode, setStickerMode] = useState(false)
  const [slapRequest, setSlapRequest] = useState<SlapRequest | null>(null)
  const [clearSeq, setClearSeq] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)
  const slapSeq = useRef(0)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2300)
  }, [])

  const triggerSlap = useCallback(
    (sticker: StickerDef, ndcX?: number, ndcY?: number) => {
      setAvatarMode('bust')
      slapSeq.current += 1
      setSlapRequest({
        sticker,
        ndcX: ndcX ?? (Math.random() - 0.5) * 0.34,
        ndcY: ndcY ?? (Math.random() - 0.45) * 0.42,
        seq: slapSeq.current,
      })
      showToast(`Slapped ${sticker.label} onto the 3D Bust!`)
    },
    [showToast]
  )

  const handleClearStickers = useCallback(() => {
    setClearSeq((s) => s + 1)
    showToast('Cleared slapped stickers')
  }, [showToast])

  const handleCopyEmail = useCallback(() => {
    const email = 'fardeen.ctps@gmail.com'
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {})
    }
    showToast(`Copied ${email} to clipboard!`)
  }, [showToast])

  // Allow clicking anywhere on the viewport in Sticker Mode to slap a DevOps sticker onto the 3D Bust
  useEffect(() => {
    if (!stickerMode) return
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('button, a, .wk-card, .wk-detail')) return
      const ndcX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      const ndcY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1
      const st = DEVOPS_STICKERS[Math.floor(Math.random() * DEVOPS_STICKERS.length)]
      triggerSlap(st, ndcX, ndcY)
    }
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  }, [stickerMode, triggerSlap])

  const { scrollY } = useScroll()
  // Works overlay: darken background as works section enters center of viewport
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)']
  )
  // Scroll scrim: darken right side after leaving hero for resume readability
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  // Hero scroll cue fade out
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // Frosted right rail: fade in when entering resume section
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // Hero corner frame & metadata fade out on scroll
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      {/* Fixed interactive 3D avatar & floating DevOps stickers stage */}
      <div className="scene-bg" aria-hidden="true">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 2]}
          camera={{ position: [0, 0.35, 5.1], fov: 38, near: 0.1, far: 100 }}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }}
        >
          <AvatarStage mode={avatarMode} slapRequest={slapRequest} clearSeq={clearSeq} />
        </Canvas>
      </div>

      {/* Mode Controls: Photo Avatar / 3D Bust + Sticker Mode */}
      <div className="mode-bar">
        <button
          className={`mode-pill${avatarMode === 'photo' ? ' is-active' : ''}`}
          onClick={() => {
            setAvatarMode('photo')
            setStickerMode(false)
            showToast('Switched to Photo Avatar')
          }}
        >
          Photo Avatar
        </button>
        <button
          className={`mode-pill${avatarMode === 'bust' ? ' is-active' : ''}`}
          onClick={() => {
            setAvatarMode('bust')
            showToast('Switched to 3D Bust')
          }}
        >
          3D Bust
        </button>
        <button
          className={`mode-pill${stickerMode ? ' is-sticker-on' : ''}`}
          onClick={() => {
            const next = !stickerMode
            setStickerMode(next)
            if (next) {
              setAvatarMode('bust')
              showToast('Sticker Mode ON — click anywhere on the 3D Bust!')
            } else {
              showToast('Sticker Mode OFF')
            }
          }}
        >
          <span className="mode-dot" aria-hidden="true" />
          <span>Sticker Mode</span>
        </button>
      </div>

      {/* Scroll-darken scrim */}
      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      {/* Works section fog */}
      <motion.div
        className="stage-fog"
        style={{ background: fogBg }}
        aria-hidden="true"
      />

      {/* Frosted right rail */}
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      {/* Hero hairline frame & corner metadata */}
      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">Fardeen Ali</span>
          <span>DevOps / SRE Engineer</span>
        </div>
        <div className="hero-meta hm-tr">Portfolio — 2026</div>
        <div className="hero-meta hm-bl">Cloud · GitOps · IaC</div>
        <div className="hero-meta hm-right">Based in Noida, India</div>
      </motion.div>

      {/* Film grain overlay */}
      <NoiseOverlay />

      {/* Scrollable content */}
      <main className="content">
        <Hero cueOpacity={cueOpacity} />
        <Resume />
        <StickerWall onSlap={(st) => triggerSlap(st)} onClear={handleClearStickers} />
        <Works innerRef={worksRef} />
        <Contact onCopyEmail={handleCopyEmail} />
      </main>

      {toast && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  )
}
