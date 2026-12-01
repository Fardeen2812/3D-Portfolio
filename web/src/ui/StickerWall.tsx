import { motion } from 'framer-motion'
import { DEVOPS_STICKERS, type StickerDef } from '../scene/AvatarStage'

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
            <span
              className="sticker-dot"
              style={{ background: st.bg, borderColor: st.accent }}
              aria-hidden="true"
            />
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
