import { useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { EXPERIENCE_TIMELINE } from '../data/experienceData'
import { PROJECTS_DATA } from '../data/projectsData'
import { SectionHeader } from './ui/SectionHeader'
import { ChamferPanel } from './ui/ChamferPanel'
import { Tag } from './ui/Tag'
import { ArrowUpRightIcon, CrosshairMark } from './ui/Icons'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { TiltedGlareCard } from './motion/TiltedGlareCard'
import './Experience.css'

interface TimelineEntry {
  id: string
  category: string
  organization: string
  title: string
  location?: string
  startDate?: string
  endDate?: string
  description?: string
  responsibilities?: string[]
  technologies?: string[]
  coursework?: string[]
  logo?: { type: string; label: string }
  relatedProjectId?: string | null
  externalUrl?: string | null
  externalLabel?: string
  achievementType?: string | null
}

function formatDuration(startDate?: string, endDate?: string) {
  if (!startDate) return ''
  return endDate ? `${startDate} – ${endDate}` : startDate
}

function OrgLogoMark({ logo }: { logo?: { type: string; label: string } }) {
  if (!logo) return null
  if (logo.type === 'aws') {
    return (
      <span className="exp-org-badge exp-org-badge-aws" aria-hidden="true">
        <svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg">
          <text
            x="5"
            y="21"
            fill="currentColor"
            fontFamily="Sora, sans-serif"
            fontWeight="700"
            fontSize="20"
            letterSpacing="-0.5"
          >
            aws
          </text>
          <path d="M9 26.5C19.5 33 41 33 53 25.5" stroke="var(--red)" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M49.5 23.2L54.8 24.8L52.6 29.8" stroke="var(--red)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }
  if (logo.type === 'monogram') {
    return (
      <span className="exp-org-badge" aria-hidden="true">
        <GraduationCap size={17} />
      </span>
    )
  }
  return (
    <span className="exp-org-badge" aria-hidden="true">
      <Briefcase size={16} />
    </span>
  )
}

export default function Experience() {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.05)
  const timelineRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string>('juntoz')

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 68%'],
  })
  const progressY = useSpring(scrollYProgress, { stiffness: 200, damping: 28, restDelta: 0.001 })

  const timeline = EXPERIENCE_TIMELINE as TimelineEntry[]

  const handleNavigateProject =
    (project: { name: string }) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault()
      const projectCards = Array.from(document.querySelectorAll('#projects article'))
      const matchingCard = projectCards.find((card) => {
        const heading = card.querySelector('h3')
        return heading?.textContent?.trim().toLowerCase() === project.name.toLowerCase()
      })
      const target = matchingCard || document.getElementById('projects')
      if (!target) return
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 84)
      window.scrollTo({ top, behavior: 'smooth' })
    }

  return (
    <section id="experience" ref={ref}>
      <div className="exp-container">
        <div className={`rg-reveal${visible ? ' is-visible' : ''}`}>
          <SectionHeader
            index="03"
            label="EXPERIENCE"
            title={
              <SplitTextReveal
                text="Experience & Education."
                mode="chars"
                stagger={0.022}
                accentFromWord="Education."
                accentClassName="rg-sec-title-accent"
              />
            }
            subtitle="My academic journey, professional experience and milestones in software development."
          />
        </div>

        <div ref={timelineRef} className={`exp-timeline${visible ? ' is-visible' : ''}`}>
          {/* Structural rail + scroll-driven crimson progress line */}
          <div className="exp-spine-track" aria-hidden="true">
            <motion.div className="exp-spine-progress" style={{ scaleY: progressY }} />
          </div>

          <div className="exp-list">
            {timeline.map((entry, idx) => {
              const duration = formatDuration(entry.startDate, entry.endDate)
              const relatedProject = entry.relatedProjectId
                ? PROJECTS_DATA.find((p) => p.id === entry.relatedProjectId)
                : null
              const isLit = activeId === entry.id
              const numLabel = `0${idx + 1}`

              return (
                <motion.article
                  key={entry.id}
                  id={`milestone-${entry.id}`}
                  className={`exp-milestone${isLit ? ' is-lit' : ''}`}
                  onMouseEnter={() => setActiveId(entry.id)}
                  onViewportEnter={() => setActiveId(entry.id)}
                  viewport={{ amount: 0.45 }}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {/* Narrow Left Date & Identity Column */}
                  <div className="exp-date-col">
                    <motion.time
                      className="exp-date-pill"
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{ duration: 0.45, delay: 0.08 }}
                    >
                      {duration || entry.category}
                    </motion.time>

                    <div className="exp-org-meta">
                      <OrgLogoMark logo={entry.logo} />
                      <div className="exp-org-text">
                        <div className="exp-org-name">
                          <SplitTextReveal text={entry.organization} mode="words" stagger={0.05} />
                        </div>
                        {entry.location && (
                          <div className="exp-org-loc">
                            <MapPin size={12} aria-hidden="true" />
                            <span>{entry.location}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="exp-cat-row">
                      <Tag tone={entry.achievementType ? 'red' : 'dark'}>
                        {entry.category}
                      </Tag>
                    </div>
                  </div>

                  {/* Interactive Timeline Node */}
                  <div className="exp-node-col" aria-hidden="true">
                    <div className={`exp-node-ring${isLit ? ' is-lit' : ''}`}>
                      <CrosshairMark size={20} className="exp-node-mark" />
                    </div>
                  </div>

                  {/* Wider Right Content Column with 3D Card Tilt & Subtle Giant Numeral */}
                  <div className="exp-content-col">
                    <TiltedGlareCard maxTilt={4} glareOpacity={0.14}>
                      <ChamferPanel
                        variant="glass"
                        chamfer="lg"
                        brackets
                        elevated={isLit}
                        className={`exp-surface-panel${isLit ? ' is-lit' : ''}`}
                        innerClassName="exp-surface-inner"
                      >
                        <span className="exp-bg-numeral" aria-hidden="true">
                          {numLabel}
                        </span>

                        <div className="exp-card-body">
                          {entry.achievementType && (
                            <div style={{ marginBottom: 12 }}>
                              <Tag tone="red">{entry.achievementType}</Tag>
                            </div>
                          )}

                          <h3 className="exp-role-title">{entry.title}</h3>
                          {entry.description && <p className="exp-desc">{entry.description}</p>}

                          {entry.responsibilities && entry.responsibilities.length > 0 && (
                            <ul className="exp-resp-list">
                              {entry.responsibilities.map((item, rIdx) => (
                                <motion.li
                                  key={item}
                                  className="exp-resp-item"
                                  initial={{ opacity: 0, x: -10 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true, amount: 0.25 }}
                                  transition={{
                                    duration: 0.42,
                                    delay: Math.min(rIdx * 0.06, 0.28),
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                >
                                  {item}
                                </motion.li>
                              ))}
                            </ul>
                          )}

                          {entry.technologies && entry.technologies.length > 0 && (
                            <div className="exp-chip-group" aria-label="Technologies used">
                              {entry.technologies.map((tech, tIdx) => (
                                <motion.span
                                  key={tech}
                                  initial={{ opacity: 0, y: 6 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={{ once: true, amount: 0.2 }}
                                  transition={{ duration: 0.3, delay: tIdx * 0.04 }}
                                >
                                  <Tag tone="muted">{tech}</Tag>
                                </motion.span>
                              ))}
                            </div>
                          )}

                          {entry.coursework && entry.coursework.length > 0 && (
                            <div className="exp-coursework-block">
                              <span className="exp-sublabel">Relevant Coursework</span>
                              <div className="exp-chip-group" aria-label="Relevant coursework">
                                {entry.coursework.map((course, cIdx) => (
                                  <motion.span
                                    key={course}
                                    initial={{ opacity: 0, y: 6 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.3, delay: cIdx * 0.04 }}
                                  >
                                    <Tag tone="muted">{course}</Tag>
                                  </motion.span>
                                ))}
                              </div>
                            </div>
                          )}

                          {(relatedProject || entry.externalUrl) && (
                            <div className="exp-actions">
                              {relatedProject && (
                                <a
                                  href="#projects"
                                  className="exp-action-link"
                                  onClick={handleNavigateProject(relatedProject)}
                                  aria-label={`View Related Projects — ${relatedProject.name}`}
                                >
                                  <span>View Related Projects</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}

                              {entry.externalUrl && (
                                <a
                                  href={entry.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="exp-action-link"
                                  aria-label={`${entry.externalLabel || 'Programme Details'} — ${entry.title} (opens in a new tab)`}
                                >
                                  <span>{entry.externalLabel || 'Programme Details'}</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </ChamferPanel>
                    </TiltedGlareCard>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
