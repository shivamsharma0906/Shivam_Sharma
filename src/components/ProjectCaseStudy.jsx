import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { GitHubIcon } from './BrandIcons'
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  Server,
  Layout,
  Cloud,
  Wrench,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import './ProjectCaseStudy.css'

const STACK_ICONS = {
  Frontend: Layout,
  Backend: Server,
  Database: Database,
  'AI and Machine Learning': Cpu,
  'External Services': Cloud,
  'Deployment & QA': Wrench,
}

function ArchitectureDiagram() {
  return (
    <div className="pcs-arch-wrap" role="img" aria-label="Upasthiti 3.0 four-tier system architecture connecting React client, Express API gateway, PostgreSQL database, Python FastAPI Hybrid RAG microservice, and external Google Gemini API">
      <div className="pcs-arch-grid">
        <div className="pcs-arch-node pcs-arch-client">
          <span className="pcs-arch-tier">Client Layer</span>
          <h4>React 18 + TypeScript UI</h4>
          <p>Student / Faculty / Admin Portals, QR Scanner, Recharts, SafeMarkdown</p>
        </div>

        <div className="pcs-arch-connector" aria-hidden="true">
          <span className="pcs-conn-line" />
          <span className="pcs-conn-label">HTTPS / JWT</span>
        </div>

        <div className="pcs-arch-node pcs-arch-gateway">
          <span className="pcs-arch-tier">API Gateway (:5000)</span>
          <h4>Node.js + Express</h4>
          <p>RBAC Verification, PII Scrubbing, Rate Limits, Shared Secret Proxy</p>
        </div>

        <div className="pcs-arch-split">
          <div className="pcs-arch-branch">
            <div className="pcs-arch-connector is-vertical" aria-hidden="true">
              <span className="pcs-conn-line" />
              <span className="pcs-conn-label">Prisma ORM / Mutex JSON</span>
            </div>
            <div className="pcs-arch-node pcs-arch-db">
              <span className="pcs-arch-tier">Persistence</span>
              <h4>PostgreSQL 15+</h4>
              <p>Users, Timetables, Rotating QR Sessions, Attendance Logs &amp; Quiz History</p>
            </div>
          </div>

          <div className="pcs-arch-branch">
            <div className="pcs-arch-connector is-vertical" aria-hidden="true">
              <span className="pcs-conn-line" />
              <span className="pcs-conn-label">X-AI-Service-Secret + Verified Role</span>
            </div>
            <div className="pcs-arch-node pcs-arch-ai">
              <span className="pcs-arch-tier">AI Microservice (:8000)</span>
              <h4>Python FastAPI Engine</h4>
              <p>Local MiniLM CPU Embeddings, FAISS + BM25 RRF Hybrid RAG, Deterministic Math</p>
            </div>

            <div className="pcs-arch-connector is-vertical" aria-hidden="true">
              <span className="pcs-conn-line" />
              <span className="pcs-conn-label">External API (Non-PII Context)</span>
            </div>
            <div className="pcs-arch-node pcs-arch-ext">
              <span className="pcs-arch-tier">External LLM Service</span>
              <h4>Google Gemini API</h4>
              <p>gemini-3.1-flash-lite Synthesis &amp; Structured Study/Quiz Generation</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProjectCaseStudy({ project, triggerRef, onClose }) {
  const isOpen = Boolean(project && project.caseStudy)

  useEffect(() => {
    if (!isOpen) return
    const returnFocusEl = triggerRef?.current
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      returnFocusEl?.focus()
    }
  }, [isOpen, triggerRef])

  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <CaseStudyDialog
          key={project.id}
          project={project}
          onClose={onClose}
        />
      )}
    </AnimatePresence>,
    document.body
  )
}

function CaseStudyDialog({ project, onClose }) {
  const closeBtnRef = useRef(null)
  const [galleryIdx, setGalleryIdx] = useState(0)
  const touchStartXRef = useRef(null)

  const cs = project.caseStudy
  const allShots = [
    project.screenshot,
    ...(project.additionalScreenshots || []),
    ...(project.mobileScreenshot ? [project.mobileScreenshot] : []),
  ].filter(Boolean)
  const currentShot = allShots[galleryIdx]
  const isCurrentMobile = Boolean(currentShot && currentShot.height > currentShot.width)

  useEffect(() => {
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus()
    }, 60)

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowRight' && allShots.length > 1) {
        setGalleryIdx((i) => (i + 1) % allShots.length)
      } else if (e.key === 'ArrowLeft' && allShots.length > 1) {
        setGalleryIdx((i) => (i - 1 + allShots.length) % allShots.length)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose, allShots.length])

  return (
        <Motion.div
          className="pcs-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pcs-modal-title"
        >
          <Motion.div
            className="pcs-shell"
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Sticky Header */}
            <header className="pcs-topbar">
              <div className="pcs-topbar-meta">
                <span className="pcs-badge">{project.developmentStatus}</span>
                <span className="pcs-category">{project.category}</span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="pcs-close-btn"
                onClick={onClose}
                aria-label="Close case study"
              >
                <X size={18} aria-hidden="true" />
                <span>Close</span>
              </button>
            </header>

            <div className="pcs-scroll">
              <div className="pcs-hero">
                <h2 id="pcs-modal-title" className="pcs-title">
                  {project.name} <span className="pcs-title-sub">Case Study</span>
                </h2>
                <p className="pcs-lead">{cs.overview}</p>

                <div className="pcs-hero-actions">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      <span>Live Application</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <GitHubIcon size={14} />
                    <span>Source Code</span>
                  </a>
                </div>
              </div>

              {/* Screenshot Gallery */}
              {allShots.length > 0 && (
                <section className="pcs-section">
                  <div className="pcs-section-head">
                    <h3>Application Screens</h3>
                    {allShots.length > 1 && (
                      <div className="pcs-gal-controls">
                        <button
                          type="button"
                          className="pcs-gal-btn"
                          onClick={() => setGalleryIdx((i) => (i - 1 + allShots.length) % allShots.length)}
                          aria-label="Previous screenshot"
                        >
                          <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <span className="pcs-gal-count">
                          {galleryIdx + 1} / {allShots.length}
                        </span>
                        <button
                          type="button"
                          className="pcs-gal-btn"
                          onClick={() => setGalleryIdx((i) => (i + 1) % allShots.length)}
                          aria-label="Next screenshot"
                        >
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`pcs-gallery-frame${isCurrentMobile ? ' is-mobile-shot' : ''}`}
                    onTouchStart={(e) => {
                      touchStartXRef.current = e.touches?.[0]?.clientX ?? null
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartXRef.current === null || allShots.length <= 1) {
                        touchStartXRef.current = null
                        return
                      }
                      const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current
                      const delta = endX - touchStartXRef.current
                      touchStartXRef.current = null
                      if (delta <= -40) setGalleryIdx((i) => (i + 1) % allShots.length)
                      else if (delta >= 40) setGalleryIdx((i) => (i - 1 + allShots.length) % allShots.length)
                    }}
                  >
                    <img
                      src={currentShot.src}
                      alt={currentShot.alt}
                      width={currentShot.width}
                      height={currentShot.height}
                    />
                    <p className="pcs-gallery-caption">{currentShot.caption}</p>
                  </div>
                </section>
              )}

              {/* Problem Statement & Contribution */}
              <div className="pcs-two-col">
                <section className="pcs-card">
                  <h3>Problem Statement</h3>
                  <p>{cs.problemStatement}</p>
                </section>
                <section className="pcs-card">
                  <h3>My Contribution</h3>
                  <p>{cs.contribution}</p>
                </section>
              </div>

              {/* System Architecture */}
              <section className="pcs-section">
                <div className="pcs-section-head">
                  <h3>System Architecture</h3>
                  <span className="pcs-section-note">Verified local ML retrieval vs external LLM synthesis</span>
                </div>
                <ArchitectureDiagram />
              </section>

              {/* Grouped Technology Stack */}
              <section className="pcs-section">
                <div className="pcs-section-head">
                  <h3>Technology Stack</h3>
                </div>
                <div className="pcs-stack-grid">
                  {cs.groupedStack.map((grp) => {
                    const Icon = STACK_ICONS[grp.group] || Wrench
                    return (
                      <div key={grp.group} className="pcs-stack-card">
                        <div className="pcs-stack-head">
                          <Icon size={15} className="pcs-stack-icon" aria-hidden="true" />
                          <h4>{grp.group}</h4>
                        </div>
                        <ul className="pcs-stack-list">
                          {grp.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </section>

              {/* Key Features */}
              <section className="pcs-section">
                <div className="pcs-section-head">
                  <h3>Key Implemented Features</h3>
                </div>
                <div className="pcs-features-grid">
                  {cs.keyFeatures.map((feat) => (
                    <div key={feat} className="pcs-feature-item">
                      <CheckCircle2 size={16} className="pcs-check-icon" aria-hidden="true" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Technical Challenges & Solutions */}
              <section className="pcs-section">
                <div className="pcs-section-head">
                  <h3>Technical Challenges &amp; Engineering Solutions</h3>
                </div>
                <div className="pcs-challenges-list">
                  {cs.challenges.map((ch, idx) => (
                    <div key={idx} className="pcs-challenge-row">
                      <div className="pcs-ch-block">
                        <span className="pcs-ch-label">Challenge</span>
                        <p>{ch.challenge}</p>
                      </div>
                      <div className="pcs-ch-block">
                        <span className="pcs-ch-label is-solution">Solution</span>
                        <p>{ch.solution}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Verified Evaluation & Benchmark Results */}
              <section className="pcs-section">
                <div className="pcs-section-head">
                  <h3>Verification &amp; Benchmark Results</h3>
                  <span className="pcs-section-note">Measured via automated test suites &amp; synthetic evaluation corpus</span>
                </div>
                <div className="pcs-results-grid">
                  {cs.results.map((r) => (
                    <div key={r.metric} className="pcs-result-card">
                      <div className="pcs-result-metric">{r.metric}</div>
                      <p className="pcs-result-detail">{r.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </Motion.div>
        </Motion.div>
  )
}
