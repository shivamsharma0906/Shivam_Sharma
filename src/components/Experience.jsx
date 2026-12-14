import { useRef, useState } from 'react'
import {
  motion as Motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'
import { ArrowUpRight, MapPin, Award, GraduationCap, Briefcase } from 'lucide-react'
import { EXPERIENCE_TIMELINE } from '../data/experienceData'
import { PROJECTS_DATA } from '../data/projectsData'
import './Experience.css'

const EASE_OUT = [0.22, 1, 0.36, 1]

function getCategoryVariant(category) {
  if (category === 'Education') return 'edu'
  if (category === 'Scholarships & Recognition') return 'award'
  return 'work'
}

function formatDuration(startDate, endDate) {
  if (!startDate) return ''
  return endDate ? `${startDate} – ${endDate}` : startDate
}

function OrgLogoMark({ logo }) {
  if (!logo) return null
  if (logo.type === 'aws') {
    return (
      <span className="exp-org-badge exp-org-badge-aws" aria-hidden="true">
        <svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg">
          <text
            x="5"
            y="21"
            fill="currentColor"
            fontFamily="'Inter', sans-serif"
            fontWeight="700"
            fontSize="20"
            letterSpacing="-0.5"
          >
            aws
          </text>
          <path
            d="M9 26.5C19.5 33 41 33 53 25.5"
            stroke="#FF9900"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M49.5 23.2L54.8 24.8L52.6 29.8"
            stroke="#FF9900"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    )
  }

  if (logo.type === 'monogram') {
    return (
      <span className="exp-org-badge exp-org-badge-edu" aria-hidden="true">
        <GraduationCap size={17} />
      </span>
    )
  }

  return (
    <span className="exp-org-badge exp-org-badge-work" aria-hidden="true">
      <Briefcase size={15} />
    </span>
  )
}

function TimelineOrgChip({ entry, shouldReduceMotion }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [2.5, -2.5]), { stiffness: 200, damping: 24 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-2.5, 2.5]), { stiffness: 200, damping: 24 })

  const onPointerMove = (e) => {
    if (shouldReduceMotion || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const onPointerLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <div
      className="exp-org-perspective"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <Motion.div
        className="exp-org-chip"
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX: rx,
                rotateY: ry,
                transformStyle: 'preserve-3d',
              }
        }
      >
        <OrgLogoMark logo={entry.logo} />
        <div className="exp-org-text">
          <div className={`exp-org-name${entry.logo?.type === 'wordmark' ? ' is-wordmark' : ''}`}>
            {entry.organization}
          </div>
          {entry.location && (
            <div className="exp-org-loc">
              <MapPin size={11} aria-hidden="true" />
              <span>{entry.location}</span>
            </div>
          )}
        </div>
      </Motion.div>
    </div>
  )
}

function TimelineMilestone({ entry, index, shouldReduceMotion, onNavigateProject }) {
  const rowRef = useRef(null)
  const [hovered, setHovered] = useState(false)

  /* Activates when milestone enters the central reading band */
  const inFocalBand = useInView(rowRef, {
    margin: '-28% 0px -32% 0px',
    amount: 0.25,
  })

  const variant = getCategoryVariant(entry.category)
  const duration = formatDuration(entry.startDate, entry.endDate)
  const relatedProject = entry.relatedProjectId
    ? PROJECTS_DATA.find((p) => p.id === entry.relatedProjectId)
    : null
  const isActive = inFocalBand || hovered

  return (
    <Motion.article
      ref={rowRef}
      id={`milestone-${entry.id}`}
      className={`exp-milestone is-${variant}${isActive ? ' is-active' : ''}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.48, delay: index * 0.08, ease: EASE_OUT }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Left Metadata Column (30-32% on desktop, compact header on mobile) */}
      <div className="exp-meta-col">
        <div className="exp-meta-top">
          <span className={`exp-cat-pill is-${variant}`}>{entry.category}</span>
          {duration && <time className="exp-duration">{duration}</time>}
        </div>

        <TimelineOrgChip entry={entry} shouldReduceMotion={shouldReduceMotion} />
      </div>

      {/* Center Animated Node Column */}
      <div className="exp-node-col" aria-hidden="true">
        <span className={`exp-node is-${variant}${isActive ? ' is-active' : ''}`}>
          <span className="exp-node-core" />
        </span>
      </div>

      {/* Right Content Column */}
      <div className="exp-content-col">
        <div className="exp-content-surface">
          {entry.achievementType && (
            <div className="exp-achievement-tag">
              <Award size={13} aria-hidden="true" />
              <span>{entry.achievementType}</span>
            </div>
          )}

          <h3 className="exp-role-title">{entry.title}</h3>

          {entry.description && <p className="exp-desc">{entry.description}</p>}

          {entry.responsibilities?.length > 0 && (
            <ul className="exp-resp-list">
              {entry.responsibilities.map((item) => (
                <li key={item} className="exp-resp-item">
                  {item}
                </li>
              ))}
            </ul>
          )}

          {entry.technologies?.length > 0 && (
            <div className="exp-chip-group" aria-label="Technologies used">
              {entry.technologies.map((tech) => (
                <span key={tech} className="exp-chip">
                  {tech}
                </span>
              ))}
            </div>
          )}

          {entry.coursework?.length > 0 && (
            <div className="exp-coursework-block">
              <span className="exp-sublabel">Relevant Coursework</span>
              <div className="exp-chip-group" aria-label="Relevant coursework">
                {entry.coursework.map((course) => (
                  <span key={course} className="exp-chip is-course">
                    {course}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(relatedProject || entry.externalUrl) && (
            <div className="exp-actions">
              {relatedProject && (
                <a
                  href={`#projects`}
                  className="exp-action-link"
                  onClick={onNavigateProject(relatedProject)}
                  aria-label={`View related project showcase for ${relatedProject.name}`}
                >
                  <span>View Related Projects</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}

              {entry.externalUrl && (
                <a
                  href={entry.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`exp-action-link${variant === 'award' ? ' is-aws' : ''}`}
                  aria-label={`${entry.externalLabel || 'Programme Details'} — ${entry.title} (opens in a new tab)`}
                >
                  <span>{entry.externalLabel || 'Programme Details'}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </Motion.article>
  )
}

export default function Experience() {
  const timelineRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.78', 'end 0.55'],
  })
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  })
  const spineScaleY = shouldReduceMotion ? 1 : smoothScale

  const handleNavigateProject = (project) => (e) => {
    e.preventDefault()
    const projectCards = Array.from(document.querySelectorAll('#projects article'))
    const matchingCard = projectCards.find((card) => {
      const heading = card.querySelector('h3')
      return heading?.textContent?.trim().toLowerCase() === project.name.toLowerCase()
    })
    const target = matchingCard || document.getElementById('projects')
    if (!target) return
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 84)
    window.scrollTo({
      top,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="experience">
      <div className="exp-container">
        <Motion.header
          className="exp-header"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <h2 className="exp-title">
            Experience <span className="exp-title-amp">&amp;</span>{' '}
            <span className="exp-title-break">Education.</span>
          </h2>
          <p className="exp-subtitle">
            My academic journey, professional experience and milestones in software development.
          </p>
        </Motion.header>

        <div className="exp-timeline" ref={timelineRef}>
          {/* Animated Scroll-Driven Center Spine (Desktop) / Left Spine (Mobile) */}
          <div className="exp-spine-rail" aria-hidden="true">
            <Motion.div className="exp-spine-fill" style={{ scaleY: spineScaleY }} />
          </div>

          <div className="exp-list">
            {EXPERIENCE_TIMELINE.map((entry, idx) => (
              <TimelineMilestone
                key={entry.id}
                entry={entry}
                index={idx}
                shouldReduceMotion={shouldReduceMotion}
                onNavigateProject={handleNavigateProject}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
