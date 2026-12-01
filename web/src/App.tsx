import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import AvatarStage, { type AvatarMode } from './scene/AvatarStage'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'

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
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <AvatarStage mode={avatarMode} />
        </Canvas>
      </div>

      {/* Avatar Mode Pill Toggle (Photo Avatar <-> 3D Bust) */}
      <button
        className="lang-toggle"
        onClick={() => setAvatarMode((m) => (m === 'photo' ? 'bust' : 'photo'))}
        aria-label="Switch avatar mode"
      >
        {avatarMode === 'photo' ? '3D Bust' : 'Photo Avatar'}
      </button>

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
        <Works innerRef={worksRef} />
      </main>
    </>
  )
}
