import { motion } from 'framer-motion'
import { GitHubIcon, LinkedInIcon, MailIcon } from './SocialIcons'

export default function Contact({ onCopyEmail }: { onCopyEmail: () => void }) {
  return (
    <footer className="contact-section" id="contact">
      <motion.div
        className="contact-card"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="contact-status">
          <span className="status-pulse" aria-hidden="true" />
          <span>Open to DevOps &amp; SRE Roles</span>
        </div>

        <h2 className="contact-title">Let’s Connect</h2>
        <p className="contact-copy">
          Whether you’re scaling Kubernetes clusters, adopting GitOps workflows, or optimizing cloud
          reliability — let’s build resilient systems together.
        </p>

        <div className="contact-actions">
          <button type="button" className="contact-btn primary" onClick={onCopyEmail}>
            <MailIcon className="contact-ico" />
            <span>fardeen.ctps@gmail.com</span>
            <span className="contact-badge">Copy</span>
          </button>

          <a
            className="contact-btn"
            href="https://www.linkedin.com/in/fardeen-aliii"
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedInIcon className="contact-ico" />
            <span>LinkedIn</span>
          </a>

          <a
            className="contact-btn"
            href="https://github.com/Fardeen2812"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitHubIcon className="contact-ico" />
            <span>GitHub</span>
          </a>

          <a className="contact-btn" href="tel:+917282044027">
            <span>+91-7282044027</span>
          </a>
        </div>

        <div className="contact-foot">
          <span>Fardeen Ali · DevOps / SRE Engineer · Noida, UP, India</span>
          <span>Move cursor to guide eyes · Switch Photo Avatar / 3D Bust anytime</span>
        </div>
      </motion.div>
    </footer>
  )
}
