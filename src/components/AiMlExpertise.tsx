import { lazy, Suspense, useRef, useState, type CSSProperties } from 'react'
import { motion, useInView } from 'framer-motion'
import { Brain, Network, Eye, Sparkles, Code2, type LucideIcon } from 'lucide-react'
import { SectionHeader } from './ui/SectionHeader'
import { ChamferPanel } from './ui/ChamferPanel'
import { Tag } from './ui/Tag'
import { SpecCard } from './ui/SpecCard'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { TiltedGlareCard } from './motion/TiltedGlareCard'
import './AiMlExpertise.css'

const NeuralNetwork3D = lazy(() => import('./NeuralNetwork3D'))

interface FocusArea {
  id: string
  code: string
  title: string
  desc: string
  technologies: string[]
  specs: string[]
  icon: LucideIcon
}

function FocusVisual({ id }: { id: string }) {
  switch (id) {
    case 'machine-learning':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <line x1="12" y1="64" x2="208" y2="64" stroke="var(--mid)" strokeOpacity="0.35" />
            <line x1="12" y1="12" x2="12" y2="64" stroke="var(--mid)" strokeOpacity="0.35" />
            <path d="M18 56 C62 50, 118 32, 200 14" stroke="var(--red)" strokeWidth="2" strokeLinecap="round" />
            {[
              [30, 56], [56, 46], [82, 50], [108, 36], [134, 34], [162, 20], [190, 18],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="3.2"
                fill={idx % 2 === 0 ? 'var(--red)' : 'var(--ink)'}
              />
            ))}
          </svg>
        </div>
      )
    case 'deep-learning':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            {[20, 38, 56].map((y1) =>
              [16, 38, 60].map((y2) => (
                <line key={`a-${y1}-${y2}`} x1="36" y1={y1} x2="110" y2={y2} stroke="var(--mid)" strokeOpacity="0.38" strokeWidth="1" />
              ))
            )}
            {[16, 38, 60].map((y1) =>
              [26, 50].map((y2) => (
                <line key={`b-${y1}-${y2}`} x1="110" y1={y1} x2="184" y2={y2} stroke="var(--red)" strokeOpacity="0.48" strokeWidth="1" />
              ))
            )}
            {[20, 38, 56].map((y) => (
              <circle key={`in-${y}`} cx="36" cy={y} r="4.2" fill="var(--bg)" stroke="var(--ink)" strokeWidth="1.5" />
            ))}
            {[16, 38, 60].map((y) => (
              <circle key={`hid-${y}`} cx="110" cy={y} r="4.5" fill="var(--bg)" stroke="var(--mid)" strokeWidth="1.5" />
            ))}
            {[26, 50].map((y) => (
              <circle key={`out-${y}`} cx="184" cy={y} r="4.5" fill="var(--red)" />
            ))}
          </svg>
        </div>
      )
    case 'computer-vision':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <path d="M52 20 V12 H64 M156 12 H168 V20 M52 56 V64 H64 M156 64 H168 V56" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="74" y="18" width="72" height="40" stroke="var(--mid)" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx="110" cy="38" r="10" stroke="var(--red)" strokeWidth="1.4" />
            <circle cx="110" cy="38" r="3" fill="var(--red)" />
            <line x1="56" y1="38" x2="164" y2="38" stroke="var(--red)" strokeOpacity="0.65" strokeWidth="1.2" />
          </svg>
        </div>
      )
    case 'generative-ai':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <rect x="16" y="24" width="46" height="28" fill="var(--bg)" stroke="var(--mid)" />
            <rect x="86" y="14" width="48" height="48" fill="var(--panel)" stroke="var(--red)" />
            <rect x="158" y="24" width="46" height="28" fill="var(--bg)" stroke="var(--ink)" />
            <path d="M62 38 H86 M134 38 H158" stroke="var(--red)" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="110" cy="38" r="5" fill="var(--red)" />
            <circle cx="39" cy="38" r="2.5" fill="var(--ink)" />
            <circle cx="181" cy="38" r="2.5" fill="var(--red)" />
          </svg>
        </div>
      )
    default:
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <rect x="16" y="16" width="54" height="44" fill="var(--bg)" stroke="var(--ink)" />
            <rect x="86" y="20" width="48" height="36" fill="var(--panel)" stroke="var(--red)" />
            <ellipse cx="176" cy="26" rx="22" ry="7" fill="var(--bg)" stroke="var(--mid)" />
            <path d="M154 26 V50 C154 54 198 54 198 50 V26" stroke="var(--mid)" />
            <path d="M70 38 H86 M134 38 H154" stroke="var(--red)" strokeWidth="1.5" />
            <line x1="24" y1="26" x2="62" y2="26" stroke="var(--red)" strokeWidth="1.5" />
          </svg>
        </div>
      )
  }
}

const FOCUS_AREAS: FocusArea[] = [
  {
    id: 'machine-learning',
    code: 'F-01',
    title: 'Machine Learning',
    desc: 'Exploring data preprocessing, feature engineering, predictive modelling and model evaluation to better understand how data can support decision-making.',
    technologies: ['Python', 'Scikit-learn', 'Pandas'],
    specs: [
      'Stack: Python · Scikit-learn · Pandas',
      'Focus: Feature Engineering & Model Evaluation',
      'Applied in: Deterministic & ML Workflows',
    ],
    icon: Brain,
  },
  {
    id: 'deep-learning',
    code: 'F-02',
    title: 'Deep Learning',
    desc: 'Learning neural network architectures, training techniques and optimization methods through practical experimentation.',
    technologies: ['PyTorch', 'TensorFlow', 'NumPy'],
    specs: [
      'Stack: PyTorch · TensorFlow · NumPy',
      'Focus: Neural Architectures & Training Loops',
      'Track: AWS AI & ML Scholars 2026',
    ],
    icon: Network,
  },
  {
    id: 'computer-vision',
    code: 'F-03',
    title: 'Computer Vision',
    desc: 'Exploring image processing, object detection and optical character recognition to understand how machines interpret visual information.',
    technologies: ['OpenCV', 'Python'],
    specs: [
      'Stack: OpenCV · Python',
      'Focus: Image Processing, Detection & OCR',
      'Goal: Applied Visual Perception Pipelines',
    ],
    icon: Eye,
  },
  {
    id: 'generative-ai',
    code: 'F-04',
    title: 'Generative AI',
    desc: 'Experimenting with large language models, prompt engineering and retrieval-augmented generation for AI-powered applications.',
    technologies: ['LangChain', 'LLMs', 'RAG'],
    specs: [
      'Stack: LangChain · FAISS · BM25 · Gemini API',
      'Focus: Hybrid RAG & Source-Grounded Synthesis',
      'Applied in: Upasthiti AI & Portfolio Assistant',
    ],
    icon: Sparkles,
  },
  {
    id: 'full-stack-development',
    code: 'F-05',
    title: 'Full-Stack Development',
    desc: 'Building and deploying responsive web applications for businesses and personal projects, from frontend interfaces to backend integration.',
    technologies: ['React', 'Node.js', 'Firebase'],
    specs: [
      'Stack: React · TypeScript · Node.js · FastAPI · PostgreSQL',
      'Focus: Client Interfaces, APIs & Deployments',
      'Applied in: Upasthiti, Juntoz, Navya & Lift & Fit',
    ],
    icon: Code2,
  },
]

export default function AiMlExpertise() {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.1)
  const nearNeuralView = useInView(ref, { once: true, margin: '480px 0px' })
  const [selectedArea, setSelectedArea] = useState<FocusArea | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  return (
    <section id="ai-ml-expertise" ref={ref}>
      <div className="focus-container">
        <div className={`rg-reveal${visible ? ' is-visible' : ''}`}>
          <SectionHeader
            index="02"
            label="FOCUS"
            title={
              <SplitTextReveal
                text="Areas of Focus."
                mode="chars"
                stagger={0.025}
                accentFromWord="Focus."
                accentClassName="rg-sec-title-accent"
              />
            }
            subtitle="The areas I'm actively exploring through coursework, experimentation and hands-on development."
          />
        </div>

        <Suspense fallback={<div className="focus-nn-placeholder" aria-hidden="true" />}>
          {nearNeuralView || visible ? (
            <NeuralNetwork3D />
          ) : (
            <div className="focus-nn-placeholder" aria-hidden="true" />
          )}
        </Suspense>

        <div className="focus-grid">
          {FOCUS_AREAS.map((area, index) => {
            const Icon = area.icon
            const isSelected = selectedArea?.id === area.id

            return (
              <motion.div
                key={area.id}
                className="focus-grid-slot"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.065,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TiltedGlareCard maxTilt={6} glareOpacity={0.18}>
                  <ChamferPanel
                    as="article"
                    variant="glass"
                    chamfer="lg"
                    brackets
                    className="focus-card-panel"
                    style={{ '--reveal-delay': `${index * 55}ms` } as CSSProperties}
                  >
                    <button
                      type="button"
                      className="focus-card-trigger"
                      aria-expanded={isSelected}
                      onClick={(e) => {
                        triggerRef.current = e.currentTarget
                        setSelectedArea(area)
                      }}
                    >
                      <div className="focus-card-top">
                        <span className="focus-icon-wrap" aria-hidden="true">
                          <Icon size={17} strokeWidth={1.7} />
                        </span>
                        <Tag tone="red" className="focus-hover-tip">
                          {`${area.code} · SPECS`}
                        </Tag>
                      </div>

                      <FocusVisual id={area.id} />

                      <h3 className="focus-card-title">{area.title}</h3>
                      <p className="focus-card-desc">{area.desc}</p>

                      <div className="focus-tags rg-tilt-depth-1" aria-label={`${area.title} technologies`}>
                        {area.technologies.map((tech) => (
                          <Tag key={tech} tone="muted">
                            {tech}
                          </Tag>
                        ))}
                      </div>
                    </button>
                  </ChamferPanel>
                </TiltedGlareCard>
              </motion.div>
            )
          })}
        </div>
      </div>

      {selectedArea && (
        <div
          className="focus-spec-overlay"
          onClick={() => setSelectedArea(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="focus-spec-dialog">
            <SpecCard
              open
              isModal
              title={`${selectedArea.code} / ${selectedArea.title}`}
              specs={selectedArea.specs}
              onClose={() => setSelectedArea(null)}
              returnFocusRef={triggerRef}
            />
          </div>
        </div>
      )}
    </section>
  )
}
