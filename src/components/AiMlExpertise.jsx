import { motion as Motion } from 'framer-motion'
import { Brain, Network, Eye, Sparkles, Code2, ArrowUpRight } from 'lucide-react'
import './AiMlExpertise.css'

/* Distinct interactive conceptual SVG visual for each Focus domain */
function FocusVisual({ id }) {
  switch (id) {
    case 'machine-learning':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <line x1="12" y1="64" x2="208" y2="64" stroke="var(--text-muted)" strokeOpacity="0.28" />
            <line x1="12" y1="12" x2="12" y2="64" stroke="var(--text-muted)" strokeOpacity="0.28" />
            <path className="fv-curve" d="M18 56 C62 50, 118 32, 200 14" stroke="var(--accent-cyan)" strokeWidth="1.9" strokeLinecap="round" />
            {[
              [30, 56], [56, 46], [82, 50], [108, 36], [134, 34], [162, 20], [190, 18],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                className="fv-node"
                cx={cx}
                cy={cy}
                r="3.2"
                fill={idx % 2 === 0 ? 'var(--accent-cyan)' : 'var(--accent-violet)'}
                style={{ animationDelay: `${idx * 0.25}s` }}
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
                <line key={`a-${y1}-${y2}`} x1="36" y1={y1} x2="110" y2={y2} stroke="var(--accent-cyan)" strokeOpacity="0.28" strokeWidth="1" />
              ))
            )}
            {[16, 38, 60].map((y1) =>
              [26, 50].map((y2) => (
                <line key={`b-${y1}-${y2}`} x1="110" y1={y1} x2="184" y2={y2} stroke="var(--accent-violet)" strokeOpacity="0.34" strokeWidth="1" />
              ))
            )}
            {[20, 38, 56].map((y, idx) => (
              <circle key={`in-${y}`} className="fv-node" cx="36" cy={y} r="4.2" fill="var(--svg-node-bg)" stroke="var(--accent-cyan)" strokeWidth="1.5" style={{ animationDelay: `${idx * 0.2}s` }} />
            ))}
            {[16, 38, 60].map((y, idx) => (
              <circle key={`hid-${y}`} className="fv-node" cx="110" cy={y} r="4.5" fill="var(--svg-node-bg)" stroke="var(--accent-violet)" strokeWidth="1.5" style={{ animationDelay: `${0.3 + idx * 0.2}s` }} />
            ))}
            {[26, 50].map((y, idx) => (
              <circle key={`out-${y}`} className="fv-node" cx="184" cy={y} r="4.5" fill="var(--accent-cyan)" style={{ animationDelay: `${0.6 + idx * 0.25}s` }} />
            ))}
          </svg>
        </div>
      )
    case 'computer-vision':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <path d="M52 20 V12 H64 M156 12 H168 V20 M52 56 V64 H64 M156 64 H168 V56" stroke="var(--accent-cyan)" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="74" y="18" width="72" height="40" rx="3" stroke="var(--accent-violet)" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx="110" cy="38" r="10" stroke="var(--accent-cyan)" strokeWidth="1.3" strokeOpacity="0.78" />
            <circle className="fv-node" cx="110" cy="38" r="3" fill="var(--accent-cyan)" />
            <line className="fv-scan" x1="56" y1="38" x2="164" y2="38" stroke="var(--accent-cyan)" strokeOpacity="0.65" strokeWidth="1.2" />
          </svg>
        </div>
      )
    case 'generative-ai':
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <rect x="16" y="24" width="46" height="28" rx="4" fill="var(--cyan-dim)" stroke="var(--accent-cyan)" strokeOpacity="0.55" />
            <rect x="86" y="14" width="48" height="48" rx="5" fill="var(--violet-dim)" stroke="var(--accent-violet)" strokeOpacity="0.7" />
            <rect x="158" y="24" width="46" height="28" rx="4" fill="var(--cyan-dim)" stroke="var(--status-success)" strokeOpacity="0.65" />
            <path className="fv-curve" d="M62 38 H86 M134 38 H158" stroke="var(--accent-cyan)" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle className="fv-node" cx="110" cy="38" r="5" fill="var(--accent-cyan)" />
            <circle cx="39" cy="38" r="2.5" fill="var(--accent-cyan)" />
            <circle cx="181" cy="38" r="2.5" fill="var(--status-success)" />
          </svg>
        </div>
      )
    default:
      return (
        <div className="focus-visual" aria-hidden="true">
          <svg viewBox="0 0 220 76" fill="none">
            <rect x="16" y="16" width="54" height="44" rx="4" fill="var(--cyan-dim)" stroke="var(--accent-cyan)" strokeOpacity="0.52" />
            <rect x="86" y="20" width="48" height="36" rx="4" fill="var(--violet-dim)" stroke="var(--accent-violet)" strokeOpacity="0.62" />
            <ellipse cx="176" cy="26" rx="22" ry="7" fill="var(--cyan-dim)" stroke="var(--accent-cyan)" strokeOpacity="0.58" />
            <path d="M154 26 V50 C154 54 198 54 198 50 V26" stroke="var(--accent-cyan)" strokeOpacity="0.58" />
            <path className="fv-curve" d="M70 38 H86 M134 38 H154" stroke="var(--accent-cyan)" strokeWidth="1.5" />
            <line x1="24" y1="26" x2="62" y2="26" stroke="var(--accent-cyan)" strokeOpacity="0.4" />
          </svg>
        </div>
      )
  }
}

const FOCUS_AREAS = [
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    desc: 'Exploring data preprocessing, feature engineering, predictive modelling and model evaluation to better understand how data can support decision-making.',
    technologies: ['Python', 'Scikit-learn', 'Pandas'],
    icon: Brain,
    relatedProject: null,
  },
  {
    id: 'deep-learning',
    title: 'Deep Learning',
    desc: 'Learning neural network architectures, training techniques and optimization methods through practical experimentation.',
    technologies: ['PyTorch', 'TensorFlow', 'NumPy'],
    icon: Network,
    relatedProject: null,
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    desc: 'Exploring image processing, object detection and optical character recognition to understand how machines interpret visual information.',
    technologies: ['OpenCV', 'Python'],
    icon: Eye,
    relatedProject: null,
  },
  {
    id: 'generative-ai',
    title: 'Generative AI',
    desc: 'Experimenting with large language models, prompt engineering and retrieval-augmented generation for AI-powered applications.',
    technologies: ['LangChain', 'LLMs', 'RAG'],
    icon: Sparkles,
    relatedProject: null,
  },
  {
    id: 'full-stack-development',
    title: 'Full-Stack Development',
    desc: 'Building and deploying responsive web applications for businesses and personal projects, from frontend interfaces to backend integration.',
    technologies: ['React', 'Node.js', 'Firebase'],
    icon: Code2,
    relatedProject: null,
  },
]

export default function AiMlExpertise() {
  return (
    <section id="ai-ml-expertise">
      <div className="focus-container">
        <Motion.div
          className="focus-header"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="focus-header-left">
            <p className="focus-eyebrow">Current Interests</p>
            <h2 className="focus-title">
              Areas of <span className="focus-title-accent">Focus.</span>
            </h2>
          </div>
          <p className="focus-subtitle">
            The areas I&apos;m actively exploring through coursework, experimentation and hands-on development.
          </p>
        </Motion.div>

        <div className="focus-grid">
          {FOCUS_AREAS.map((area, index) => {
            const Icon = area.icon
            const projectUrl = area.relatedProject?.url

            return (
              <Motion.article
                key={area.id}
                className="focus-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.48, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="focus-card-top">
                  <span className="focus-icon-wrap" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.65} />
                  </span>
                  {projectUrl && (
                    <a
                      href={projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-project-link"
                      aria-label={`View ${area.relatedProject.label || area.title} project`}
                    >
                      <span>{area.relatedProject.label || 'Project'}</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>

                <FocusVisual id={area.id} />

                <h3 className="focus-card-title">{area.title}</h3>
                <p className="focus-card-desc">{area.desc}</p>

                <div className="focus-tags" aria-label={`${area.title} technologies`}>
                  {area.technologies.map((tech) => (
                    <span key={tech} className="focus-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </Motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
