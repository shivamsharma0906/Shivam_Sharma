import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  BookOpen,
  ChevronDown,
  Check,
  Monitor,
  Smartphone,
} from 'lucide-react'
import { PROJECTS_DATA } from '../data/projectsData'
import ProjectCaseStudy from './ProjectCaseStudy'
import { GitHubIcon } from './BrandIcons'
import { SectionHeader } from './ui/SectionHeader'
import { Tag } from './ui/Tag'
import { CornerBrackets } from './ui/Icons'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { TiltedGlareCard } from './motion/TiltedGlareCard'
import { Magnet } from './motion/Magnet'
import './Projects.css'

function getDomain(url) {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/* Reusable Interactive Browser Preview Frame (Desktop/Mobile toggle, gallery & swipe) */
function ProjectPreviewStage({ project, isFlagship = false, onOpenLightbox }) {
  const [previewMode, setPreviewMode] = useState('desktop')
  const [slideIdx, setSlideIdx] = useState(0)
  const touchStartXRef = useRef(null)
  const swipedRef = useRef(false)

  const desktopScreens = [project.screenshot, ...(project.additionalScreenshots || [])].filter(Boolean)
  const mobileScreens = project.mobileScreenshot ? [project.mobileScreenshot] : []
  const hasMobile = mobileScreens.length > 0
  const isMobileView = previewMode === 'mobile' && hasMobile
  const screens = isMobileView ? mobileScreens : desktopScreens
  const safeIdx = Math.min(slideIdx, Math.max(0, screens.length - 1))
  const current = screens[safeIdx] || project.screenshot
  const domain = getDomain(project.liveUrl || project.githubUrl)

  const switchMode = (nextMode) => {
    setPreviewMode(nextMode)
    setSlideIdx(0)
  }

  const goPrev = () => {
    if (screens.length <= 1) return
    setSlideIdx((i) => (i - 1 + screens.length) % screens.length)
  }

  const goNext = () => {
    if (screens.length <= 1) return
    setSlideIdx((i) => (i + 1) % screens.length)
  }

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null
    swipedRef.current = false
  }

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || screens.length <= 1) {
      touchStartXRef.current = null
      return
    }
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current
    const delta = endX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(delta) >= 40) {
      swipedRef.current = true
      if (delta < 0) goNext()
      else goPrev()
    }
  }

  return (
    <div className={`proj-stage${isFlagship ? ' is-flagship' : ''}`}>
      <div className="proj-stage-bar">
        <div className="proj-stage-dots" aria-hidden="true">
          <span /><span /><span />
        </div>
        <a
          href={project.liveUrl || project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="proj-stage-domain"
          aria-label={`Open ${project.name} site in new tab`}
        >
          {domain}
        </a>
        <div className="proj-stage-tools">
          {hasMobile && (
            <div className="proj-view-switch" role="group" aria-label={`${project.name} preview device`}>
              <button
                type="button"
                className={`proj-view-btn${!isMobileView ? ' is-active' : ''}`}
                onClick={() => switchMode('desktop')}
                aria-pressed={!isMobileView}
                title="Desktop Preview"
              >
                <Monitor size={11} aria-hidden="true" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                className={`proj-view-btn${isMobileView ? ' is-active' : ''}`}
                onClick={() => switchMode('mobile')}
                aria-pressed={isMobileView}
                title="Mobile Preview"
              >
                <Smartphone size={11} aria-hidden="true" />
                <span>Mobile</span>
              </button>
            </div>
          )}

          {screens.length > 1 && (
            <div className="proj-gallery-nav" aria-label={`${project.name} screen switcher`}>
              <button
                type="button"
                className="proj-stage-icon-btn"
                onClick={goPrev}
                aria-label="Previous preview image"
              >
                <ChevronLeft size={13} aria-hidden="true" />
              </button>
              <span className="proj-slide-count">
                {safeIdx + 1}/{screens.length}
              </span>
              <button
                type="button"
                className="proj-stage-icon-btn"
                onClick={goNext}
                aria-label="Next preview image"
              >
                <ChevronRight size={13} aria-hidden="true" />
              </button>
            </div>
          )}

          <button
            type="button"
            className="proj-stage-icon-btn"
            onClick={() => onOpenLightbox(screens, safeIdx)}
            aria-label={`Enlarge ${project.name} screenshot`}
            title="Enlarge screenshot"
          >
            <Maximize2 size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={`proj-media${isMobileView ? ' is-mobile-view' : ''}`}
        onClick={() => {
          if (swipedRef.current) {
            swipedRef.current = false
            return
          }
          onOpenLightbox(screens, safeIdx)
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && screens.length > 1) {
            e.preventDefault()
            goNext()
          } else if (e.key === 'ArrowLeft' && screens.length > 1) {
            e.preventDefault()
            goPrev()
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenLightbox(screens, safeIdx)
          }
        }}
        aria-label={`Inspect enlarged ${current.caption || project.name} screenshot`}
      >
        <CornerBrackets />
        <AnimatePresence mode="wait">
          <Motion.img
            key={current.src}
            src={current.src}
            srcSet={current.srcSet}
            sizes={
              isMobileView
                ? '(max-width: 640px) 60vw, 240px'
                : current.srcSet
                  ? isFlagship
                    ? '(max-width: 1024px) 92vw, 760px'
                    : '(max-width: 820px) 92vw, 580px'
                  : undefined
            }
            alt={current.alt}
            width={current.width}
            height={current.height}
            loading="lazy"
            decoding="async"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.25 }}
          />
        </AnimatePresence>
      </div>

      {(screens.length > 1 || isMobileView) && (
        <div className="proj-stage-footer">
          <span className="proj-slide-caption">{current.caption}</span>
          {screens.length > 1 && (
            <div className="proj-slide-dots" role="tablist" aria-label="Select screenshot">
              {screens.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIdx}
                  aria-label={`View screen ${idx + 1}: ${s.caption}`}
                  className={`proj-slide-dot${idx === safeIdx ? ' is-active' : ''}`}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* Lightweight Fullscreen Image Lightbox */
function ImageLightbox({ state, onClose }) {
  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {state && (
        <LightboxDialog
          key={`${state.screens[0]?.src}-${state.startIdx}`}
          state={state}
          onClose={onClose}
        />
      )}
    </AnimatePresence>,
    document.body
  )
}

function LightboxDialog({ state, onClose }) {
  const closeRef = useRef(null)
  const [idx, setIdx] = useState(state.startIdx || 0)
  const touchStartXRef = useRef(null)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => closeRef.current?.focus(), 40)

    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && state.screens.length > 1) {
        setIdx((i) => (i + 1) % state.screens.length)
      } else if (e.key === 'ArrowLeft' && state.screens.length > 1) {
        setIdx((i) => (i - 1 + state.screens.length) % state.screens.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [state.screens.length, onClose])

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || state.screens.length <= 1) {
      touchStartXRef.current = null
      return
    }
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current
    const delta = endX - touchStartXRef.current
    touchStartXRef.current = null
    if (delta <= -40) setIdx((i) => (i + 1) % state.screens.length)
    else if (delta >= 40) setIdx((i) => (i - 1 + state.screens.length) % state.screens.length)
  }

  return (
        <Motion.div
          className="proj-lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged project screenshot"
        >
          <Motion.div
            className="proj-lightbox-shell"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="proj-lightbox-bar">
              <span>{state.screens[idx]?.caption}</span>
              <div className="proj-lightbox-controls">
                {state.screens.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="proj-stage-icon-btn"
                      onClick={() => setIdx((i) => (i - 1 + state.screens.length) % state.screens.length)}
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="proj-stage-icon-btn"
                      onClick={() => setIdx((i) => (i + 1) % state.screens.length)}
                      aria-label="Next image"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </>
                )}
                <button
                  ref={closeRef}
                  type="button"
                  className="proj-lightbox-close"
                  onClick={onClose}
                  aria-label="Close enlarged screenshot"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
            <img
              src={state.screens[idx]?.src}
              alt={state.screens[idx]?.alt}
              width={state.screens[idx]?.width}
              height={state.screens[idx]?.height}
              className="proj-lightbox-img"
            />
          </Motion.div>
        </Motion.div>
  )
}

export default function Projects() {
  const [caseStudyProject, setCaseStudyProject] = useState(null)
  const [lightboxState, setLightboxState] = useState(null)
  const [moreExpanded, setMoreExpanded] = useState(false)
  const caseStudyTriggerRef = useRef(null)
  const { ref, visible } = useRevealOnScroll(0.06)

  const flagship = PROJECTS_DATA.find((p) => p.flagship) || PROJECTS_DATA[0]
  const secondaryPair = PROJECTS_DATA.filter((p) => !p.flagship && p.featured)
  const additionalList = PROJECTS_DATA.filter((p) => !p.flagship && !p.featured)

  return (
    <section id="projects" ref={ref}>
      <div className="proj-container">
        {/* Section Heading */}
        <div className={`rg-reveal${visible ? ' is-visible' : ''}`}>
          <SectionHeader
            index="05"
            label="PROJECTS"
            title={
              <SplitTextReveal
                text="Featured Projects."
                mode="chars"
                stagger={0.024}
                accentFromWord="Projects."
                accentClassName="rg-sec-title-accent"
              />
            }
            subtitle="Selected work across software engineering, full-stack development and real-world business applications."
          />
        </div>

        {/* ── ROW 1: Upasthiti Full-Width Flagship Showcase (58% / 42%) ── */}
        {flagship && (
          <Motion.div
            className="proj-perspective-slot"
            initial={{ opacity: 0, y: 28, rotateX: 6 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltedGlareCard maxTilt={4.5} glareOpacity={0.16}>
              <article className="proj-flagship-card">
                <div className="proj-flagship-preview rg-tilt-depth-2">
                  <ProjectPreviewStage
                    project={flagship}
                    isFlagship
                    onOpenLightbox={(screens, startIdx) => setLightboxState({ screens, startIdx })}
                  />
                </div>

                <div className="proj-flagship-info rg-tilt-depth-1">
                  <div className="proj-meta">
                    <Tag tone="red">01 / FEATURED</Tag>
                    <span className="proj-cat">{flagship.category}</span>
                  </div>

                  <h3 className="proj-card-title is-flagship">{flagship.name}</h3>
                  <p className="proj-card-desc">{flagship.description}</p>

                  {flagship.features?.length > 0 && (
                    <ul className="proj-features-list" aria-label={`${flagship.name} implemented features`}>
                      {flagship.features.map((feat, fIdx) => (
                        <Motion.li
                          key={feat}
                          initial={{ opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.35, delay: Math.min(fIdx * 0.05, 0.22) }}
                        >
                          <Check size={13} className="proj-feat-icon" aria-hidden="true" />
                          <span>{feat}</span>
                        </Motion.li>
                      ))}
                    </ul>
                  )}

                  <div className="proj-tags">
                    {flagship.technologies.map((tech, tIdx) => (
                      <Motion.span
                        key={tech}
                        className="proj-tag"
                        initial={{ opacity: 0, y: 6 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.28, delay: Math.min(tIdx * 0.04, 0.22) }}
                      >
                        {tech}
                      </Motion.span>
                    ))}
                  </div>

                  <div className="proj-actions">
                    {flagship.liveUrl && (
                      <Magnet strength={0.2}>
                        <a
                          href={flagship.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary proj-btn"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </Magnet>
                    )}

                    <Magnet strength={0.2}>
                      <a
                        href={flagship.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary proj-btn"
                      >
                        <GitHubIcon size={14} />
                        <span>Source Code</span>
                      </a>
                    </Magnet>

                    {flagship.caseStudy && (
                      <Magnet strength={0.18}>
                        <button
                          ref={caseStudyTriggerRef}
                          type="button"
                          className="proj-case-btn"
                          onClick={() => setCaseStudyProject(flagship)}
                        >
                          <BookOpen size={14} aria-hidden="true" />
                          <span>Explore Case Study</span>
                        </button>
                      </Magnet>
                    )}
                  </div>
                </div>
              </article>
            </TiltedGlareCard>
          </Motion.div>
        )}

        {/* ── ROW 2: Balanced Two-Column Showcase (Juntoz & Navya) ── */}
        {secondaryPair.length > 0 && (
          <div className="proj-row-two">
            {secondaryPair.map((project, idx) => (
              <Motion.div
                key={project.id}
                className="proj-perspective-slot"
                initial={{ opacity: 0, y: 26, rotateX: 6 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.58,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TiltedGlareCard maxTilt={5.5} glareOpacity={0.16}>
                  <article className="proj-duo-card">
                    <div className="rg-tilt-depth-2">
                      <ProjectPreviewStage
                        project={project}
                        onOpenLightbox={(screens, startIdx) => setLightboxState({ screens, startIdx })}
                      />
                    </div>

                    <div className="proj-duo-body rg-tilt-depth-1">
                      <div className="proj-meta">
                        <Tag tone="red">{`0${idx + 2} / FEATURED`}</Tag>
                        <span className="proj-cat">{project.category}</span>
                      </div>

                      <h3 className="proj-card-title">{project.name}</h3>
                      <p className="proj-card-desc">{project.description}</p>

                      {project.features?.length > 0 && (
                        <ul className="proj-features-list is-compact">
                          {project.features.slice(0, 2).map((feat) => (
                            <li key={feat}>
                              <Check size={12} className="proj-feat-icon" aria-hidden="true" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="proj-tags">
                        {project.technologies.map((tech, tIdx) => (
                          <Motion.span
                            key={tech}
                            className="proj-tag"
                            initial={{ opacity: 0, y: 5 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.26, delay: Math.min(tIdx * 0.04, 0.2) }}
                          >
                            {tech}
                          </Motion.span>
                        ))}
                      </div>

                      <div className="proj-actions">
                        {project.liveUrl && (
                          <Magnet strength={0.2}>
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary proj-btn"
                            >
                              <span>Live Demo</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          </Magnet>
                        )}
                        <Magnet strength={0.2}>
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary proj-btn"
                          >
                            <GitHubIcon size={14} />
                            <span>Source Code</span>
                          </a>
                        </Magnet>
                      </div>
                    </div>
                  </article>
                </TiltedGlareCard>
              </Motion.div>
            ))}
          </div>
        )}

        {/* ── ROW 3: Expandable Additional Projects (Lift & Fit + future projects) ── */}
        {additionalList.length > 0 && (
          <div className="proj-more-wrap">
            <button
              type="button"
              className={`proj-more-toggle${moreExpanded ? ' is-open' : ''}`}
              aria-expanded={moreExpanded}
              aria-controls="more-projects-panel"
              onClick={() => setMoreExpanded((prev) => !prev)}
            >
              <span>{moreExpanded ? 'Hide Additional Projects' : 'More Projects'}</span>
              <ChevronDown size={15} className="proj-more-chevron" aria-hidden="true" />
            </button>

            <Motion.div
              id="more-projects-panel"
              className="proj-more-panel"
              initial={false}
              animate={
                moreExpanded
                  ? { height: 'auto', opacity: 1 }
                  : { height: 0, opacity: 0 }
              }
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              style={{
                overflow: 'hidden',
                visibility: moreExpanded ? 'visible' : 'hidden',
              }}
              aria-hidden={!moreExpanded}
              inert={!moreExpanded}
            >
              <div className="proj-more-list">
                {additionalList.map((project, addIdx) => {
                  const moreScreens = [
                    project.screenshot,
                    ...(project.additionalScreenshots || []),
                    ...(project.mobileScreenshot ? [project.mobileScreenshot] : []),
                  ].filter(Boolean)

                  return (
                  <article
                    key={project.id}
                    className="proj-more-row"
                    style={{ '--proj-accent': project.accent }}
                  >
                    <div
                      className="proj-more-thumb"
                      onClick={() => setLightboxState({ screens: moreScreens, startIdx: 0 })}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setLightboxState({ screens: moreScreens, startIdx: 0 })
                        }
                      }}
                      aria-label={`Inspect ${project.name} screenshot gallery (${moreScreens.length} screens)`}
                    >
                      <CornerBrackets />
                      <img
                        src={project.screenshot.src}
                        srcSet={project.screenshot.srcSet}
                        sizes="(max-width: 640px) 90vw, 220px"
                        alt={project.screenshot.alt}
                        width={project.screenshot.width}
                        height={project.screenshot.height}
                        loading="lazy"
                        decoding="async"
                      />
                      {moreScreens.length > 1 && (
                        <span className="proj-more-count">
                          {moreScreens.length} screens
                        </span>
                      )}
                    </div>

                    <div className="proj-more-body">
                      <div className="proj-meta">
                        <Tag tone="red">{`0${addIdx + 4} / MORE`}</Tag>
                        <span className="proj-cat">{project.category}</span>
                      </div>
                      <h3 className="proj-card-title">{project.name}</h3>
                      <p className="proj-card-desc">{project.description}</p>
                      <div className="proj-tags">
                        {project.technologies.map((tech) => (
                          <span key={tech} className="proj-tag">{tech}</span>
                        ))}
                      </div>
                    </div>

                    <div className="proj-more-actions">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary proj-btn"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary proj-btn"
                      >
                        <GitHubIcon size={14} />
                        <span>Source Code</span>
                      </a>
                    </div>
                  </article>
                  )
                })}
              </div>
            </Motion.div>
          </div>
        )}
      </div>

      {/* Interactive Case Study Overlay */}
      <ProjectCaseStudy
        project={caseStudyProject}
        triggerRef={caseStudyTriggerRef}
        onClose={() => setCaseStudyProject(null)}
      />

      {/* Screenshot Lightbox */}
      <ImageLightbox
        state={lightboxState}
        onClose={() => setLightboxState(null)}
      />
    </section>
  )
}
