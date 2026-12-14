import { motion } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const SOCIAL_LINKS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/fardeen-aliii',
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/Fardeen2812',
  },
  {
    id: 'mail',
    label: 'Email',
    href: 'mailto:fardeen.ctps@gmail.com',
  },
]

interface ResumeGroup {
  heading?: string
  logo?: string
  logoImg?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  logo?: { src: string; alt: string }
  clients?: { name: string; period: string; role?: string }[]
  points?: string[]
  groups?: ResumeGroup[]
}
const EN_ENTRIES: ResumeEntry[] = [
  {
    period: 'Jul 2023 – Present',
    place: 'HCLTech · Noida',
    role: 'Cloud Engineer · DevOps',
    clients: [
      { name: 'Zurich Insurance', period: 'Current', role: 'Cloud Engineer · Cloud operations and DevOps' },
      { name: 'Standard Insurance (SIC)', period: 'Mar 2026 – Nov 2026', role: 'DevOps Engineer' },
      { name: 'Unum', period: 'Jul 2023 – Feb 2026', role: 'DevOps Engineer' },
    ],
    points: [
      'Architected secure AWS environments (S3, Lambda, VPC) with Terraform, cutting manual work by 40%',
      'Implemented ArgoCD GitOps & Jenkins CI/CD pipelines for microservices on AWS EKS',
      'Deployed Prometheus, Grafana, CloudWatch & Dynatrace, reducing MTTR by 30%',
      'Managed AWS Secrets Manager & enforced strict IAM policies for security compliance',
    ],
  },
  {
    period: 'Jan 2022 – Jul 2023',
    place: 'HCLTech · Noida',
    role: 'Integrated Command Centre (ICC) Engineer',
    points: [
      'Maintained 99.9% SLA/OLA compliance for critical enterprise infrastructure',
      'Reduced alert noise by 50% using Dynatrace & ServiceNow automated correlation',
      'Conducted Root Cause Analysis (RCA) for outages, boosting operational efficiency by 20%',
    ],
  },
  {
    period: '2022 – 2025',
    place: 'IGNOU · New Delhi',
    role: 'Bachelor of Computer Applications (BCA)',
  },
  {
    period: '2017 – 2020',
    place: 'Al Kabir Polytechnic · Jamshedpur',
    role: 'Diploma in Computer Science & Engineering',
  },
  {
    period: 'Certifications & Connect',
    place: 'Cloud & DevOps',
    groups: [
      {
        heading: 'Certified Cloud & DevOps',
        sub: 'AWS · Azure · KodeKloud',
        items: [
          'AWS Certified Solutions Architect – Associate · Azure Fundamentals · DevOps Engineer (KodeKloud)',
        ],
        links: SOCIAL_LINKS,
      },
    ],
  },
]

const RESUME: { title: string; entries: ResumeEntry[] } = {
  title: 'Résumé',
  entries: EN_ENTRIES,
}

// Timeline focus anchors matching data/focusPoints.ts
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  const heading = group.link ? (
    <a className="about-link" href={group.link} target="_blank" rel="noopener noreferrer">
      {group.heading}
    </a>
  ) : (
    <span>{group.heading}</span>
  )

  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        {group.logoImg && (
          <span className="tl-group-logo">
            <img src={group.logoImg} alt={group.heading || ''} loading="lazy" />
          </span>
        )}
        {heading}
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          {entry.logo && (
            <span className="tl-logo-chip">
              <img src={entry.logo.src} alt={entry.logo.alt} loading="lazy" />
            </span>
          )}
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.clients && (
          <motion.ul className="clients" aria-label="Client engagements" variants={itemV}>
            {entry.clients.map((client) => (
              <li key={client.name}>
                <strong>{client.name}</strong>
                <span>{client.period}</span>
                {client.role && <p>{client.role}</p>}
              </li>
            ))}
          </motion.ul>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

export default function Resume() {
  const data = RESUME
  return (
    <section className="resume" lang="en">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
