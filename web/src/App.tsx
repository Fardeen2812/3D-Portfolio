import { useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import AvatarStage from './scene/AvatarStage'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import CloudLab from './ui/CloudLab'
import Contact from './ui/Contact'

const COPY = {
  title: 'About Fardeen',
  paragraphs: [
    "I build cloud infrastructure on AWS and Azure, automate delivery with Jenkins and Argo CD, and improve reliability through Terraform and observability.",
  ],
}

function Hero({ cueOpacity }: { cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = COPY
  return (
    <section className="hero">
      <div className="hero-gradient" aria-hidden="true" />
      <div className="about" lang="en">
        <h1 className="about-title">{title}</h1>
        <p className="hero-role">Cloud Engineer · DevOps &amp; SRE</p>
        {paragraphs.map((p, i) => (
          <p key={i} className="about-body">{p}</p>
        ))}
      </div>
      <nav className="hero-links" aria-label="Portfolio">
        <a className="contact-btn" href="#projects">View projects</a>
        <a className="contact-btn" href="#contact">Contact</a>
      </nav>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">SCROLL</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

function supportsWebGL() {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}

export default function App() {
  const [hasWebGL] = useState(supportsWebGL)
  const reducedMotion = useReducedMotion() ?? false
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2300)
  }, [])

  const handleCopyEmail = useCallback(() => {
    const email = 'fardeen.ctps@gmail.com'
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {})
    }
    showToast(`Copied ${email} to clipboard!`)
  }, [showToast])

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
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.7])
  // Hero scroll cue fade out
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // Frosted right rail: fade in when entering resume section
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // Hero corner frame & metadata fade out on scroll
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      {/* Interactive portrait */}
      <div className="scene-bg" aria-hidden="true">
        {hasWebGL ? (
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.22, 7.65], fov: 24, near: 0.1, far: 40 }}
          >
            <AvatarStage reducedMotion={reducedMotion} />
          </Canvas>
        ) : (
          <img className="scene-bg-img" src={`${import.meta.env.BASE_URL}images/avatar.jpg`} alt="" />
        )}
      </div>

      <a className="lab-launch" href="#cloud-lab">Try cloud lab</a>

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
          <span>Cloud Engineer</span>
        </div>

        <div className="hero-meta hm-bl">Cloud · GitOps · IaC</div>
        <div className="hero-meta hm-right">Based in Noida, India</div>
      </motion.div>

      {/* Film grain overlay */}
      {hasWebGL && <NoiseOverlay />}

      {/* Scrollable content */}
      <main className="content">
        <Hero cueOpacity={cueOpacity} />
        <Resume />
        <CloudLab />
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
