import { motion } from 'framer-motion'
import { DEVOPS_STICKERS, type StickerDef } from '../scene/AvatarStage'

function ToolLogo({ id }: { id: string }) {
  switch (id) {
    case 'aws':
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <text x="16" y="14" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
            aws
          </text>
          <path d="M7 18 Q16 24 25 18" fill="none" stroke="#FF9900" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'k8s':
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <polygon points="16,4 26,10 26,22 16,28 6,22 6,10" fill="#fff" />
          <circle cx="16" cy="16" r="5" fill="none" stroke="#326CE5" strokeWidth="2" />
        </svg>
      )
    case 'terraform':
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <polygon points="6,5 14,9 14,17 6,13" fill="#D8B4FE" />
          <polygon points="16,10 24,14 24,22 16,18" fill="#fff" />
          <polygon points="16,20 24,24 24,30 16,26" fill="#fff" />
        </svg>
      )
    case 'azure':
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <polygon points="5,25 14,6 19,6 12,25" fill="#7DD3FC" />
          <polygon points="14,14 19,6 27,25 16,25 19,19" fill="#fff" />
        </svg>
      )
    case 'docker':
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <rect x="11" y="7" width="4" height="3.5" fill="#fff" />
          <rect x="16" y="7" width="4" height="3.5" fill="#fff" />
          <rect x="11" y="11.5" width="4" height="3.5" fill="#fff" />
          <rect x="16" y="11.5" width="4" height="3.5" fill="#fff" />
          <rect x="21" y="11.5" width="4" height="3.5" fill="#fff" />
          <path d="M5 17 H26 Q26 25 15 25 Q6 25 5 17 Z" fill="#fff" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 32 32" className="sticker-svg">
          <circle cx="16" cy="16" r="10" fill="none" stroke="#fff" strokeWidth="2" />
          <text x="16" y="19" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">
            {id.slice(0, 2).toUpperCase()}
          </text>
        </svg>
      )
  }
}

export default function StickerWall({
  onSlap,
  onClear,
}: {
  onSlap: (sticker: StickerDef) => void
  onClear: () => void
}) {
  return (
    <section className="sticker-wall-section" id="stickers">
      <motion.div
        className="sticker-wall-head"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="section-kicker">Interactive Stack</span>
        <h2 className="section-script-title">DevOps Sticker Wall</h2>
        <p className="section-sub-copy">
          Click any die-cut vinyl sticker to slap it directly onto the 3D scene.
        </p>
      </motion.div>

      <div className="sticker-wall-grid">
        {DEVOPS_STICKERS.map((st) => (
          <button
            key={st.id}
            type="button"
            className="die-cut-sticker"
            style={{ transform: `rotate(${st.rot}deg)` }}
            onClick={() => onSlap(st)}
          >
            <span className="sticker-logo-pill" style={{ background: st.bg }} aria-hidden="true">
              <ToolLogo id={st.id} />
            </span>
            <span className="sticker-text">
              <span className="sticker-label">{st.label}</span>
              <span className="sticker-sub">{st.sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="sticker-wall-actions">
        <button type="button" className="sticker-clear-btn" onClick={onClear}>
          Clear Slapped Stickers
        </button>
      </div>
    </section>
  )
}
