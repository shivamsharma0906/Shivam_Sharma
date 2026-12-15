import { useEffect, useRef, useState } from 'react'
import {
  motion as Motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { Minimize2, Maximize2, Terminal, ArrowUpRight, Download, Pause, Play } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import './Hero.css'

const EASE_OUT = [0.22, 1, 0.36, 1]

/* ─── Verified Typewriter Roles & Timing ──────────────────────────────── */
const HERO_ROLES = [
  'AI/ML & Full-Stack Developer',
  'AI/ML Student',
  'Full-Stack Developer',
  'Machine Learning Enthusiast',
  'Computer Vision Enthusiast',
  'Problem Solver',
]

const LONGEST_ROLE = HERO_ROLES.reduce((a, b) => (b.length > a.length ? b : a), '')
const TYPE_START_DELAY_MS = 450
const TYPE_SPEED_MS = 75
const DELETE_SPEED_MS = 35
const COMPLETE_PAUSE_MS = 2000
const BETWEEN_ROLES_MS = 350

/* ─── Verified Terminal Commands & Responses ───────────────────────────── */
const PROFILE_ROWS = [
  { key: 'education', val: 'B.Tech CSE (AI & ML)' },
  { key: 'location', val: 'Kolkata, India' },
  { key: 'building', val: 'Upasthiti' },
  { key: 'focus', val: 'Applied Machine Learning' },
  { key: 'status', val: 'Open to Internships' },
]

const COMMAND_HANDLERS = {
  help: () => [
    'Commands: whoami · projects · upasthiti · skills · education · scholar · github · resume · contact · clear',
  ],
  whoami: () => [
    'Shivam Sharma — AI/ML & Full-Stack Developer',
    'Third-year B.Tech CSE (AI & ML) student at Techno Main Salt Lake, Kolkata.',
    'Building full-stack web apps and exploring ML, computer vision, and RAG systems.',
  ],
  projects: () => [
    '01  E-Commerce Website  · React, JavaScript, CSS, Vercel',
    '02  Juntoz              · React, Next.js, Tailwind CSS, Framer Motion',
    '03  Upasthiti           · React, Node.js, FastAPI, PostgreSQL, Gemini RAG',
    '04  Lift & Fit          · React, Tailwind CSS, Framer Motion',
  ],
  upasthiti: () => [
    'Upasthiti — Full-Stack Institutional Attendance & Academic Operations Platform',
    'Features live QR check-ins, role-based portals, and an academic copilot',
    'powered by Gemini, FastAPI, PostgreSQL, and FAISS-BM25 hybrid RAG.',
  ],
  skills: () => [
    'Languages  Python, TypeScript, JavaScript, C++, C, SQL',
    'Frontend   React, Next.js, Tailwind CSS, CSS3, Framer Motion',
    'Backend    Node.js, FastAPI, PostgreSQL, Firebase, MongoDB',
    'AI / ML    NumPy, Pandas, Scikit-learn, PyTorch, TensorFlow, OpenCV, LangChain',
  ],
  education: () => [
    'B.Tech in Computer Science & Engineering (AI & ML)',
    'Techno Main Salt Lake, Kolkata · 2024 – Present',
  ],
  scholar: () => [
    "AWS AI & ML Scholars 2026 — Top 4,500 Globally (out of 100,000 learners)",
    'Recipient of a fully funded Udacity Nanodegree scholarship.',
  ],
  contact: () => [
    'Email      shivam17sharma2004@gmail.com',
    'GitHub     github.com/shivamsharma0906',
    'LinkedIn   linkedin.com/in/shivam-sharma0906',
  ],
  hi: () => [
    'Welcome! Try: "whoami", "upasthiti", "projects", "skills", "scholar", or "help".',
  ],
}

/* Aliases preserved cleanly */
COMMAND_HANDLERS.stack = COMMAND_HANDLERS.skills
COMMAND_HANDLERS.project = COMMAND_HANDLERS.projects
COMMAND_HANDLERS.edu = COMMAND_HANDLERS.education
COMMAND_HANDLERS.aws = COMMAND_HANDLERS.scholar
COMMAND_HANDLERS.hello = COMMAND_HANDLERS.hi
COMMAND_HANDLERS.hey = COMMAND_HANDLERS.hi

const ALL_COMMAND_NAMES = [
  'help',
  'whoami',
  'projects',
  'upasthiti',
  'skills',
  'education',
  'github',
  'resume',
  'contact',
  'scholar',
  'clear',
  'stack',
]

const QUICK_COMMANDS = ['help', 'upasthiti', 'projects', 'skills', 'scholar', 'contact']

function isFinePointerAndMotionAllowed(reducedMotion) {
  if (reducedMotion || typeof window === 'undefined') return false
  return !window.matchMedia('(pointer: coarse)').matches
}

/* ─── Reusable Magnetic Anchor Wrapper (3–5px pull + tap feedback) ───── */
function MagneticAnchor({ className, children, reducedMotion, ...props }) {
  const ref = useRef(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.45 })
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.45 })

  const handleMove = (e) => {
    if (!isFinePointerAndMotionAllowed(reducedMotion)) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    rawX.set(Math.max(-4.5, Math.min(4.5, nx * 4.5)))
    rawY.set(Math.max(-4.5, Math.min(4.5, ny * 4.5)))
  }

  const handleLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <Motion.a
      ref={ref}
      className={className}
      style={reducedMotion ? undefined : { x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      {...props}
    >
      {children}
    </Motion.a>
  )
}

/* ─── Accessible Rotating Typewriter Title ─────────────────────────────── */
function RoleTypewriter({ heroInView, reducedMotion }) {
  const [roleIndex, setRoleIndex] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [phase, setPhase] = useState('init') // init | typing | pause-full | deleting | pause-empty
  const [userPaused, setUserPaused] = useState(false)
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  )

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const isAnimationPaused = reducedMotion || userPaused || tabHidden || !heroInView

  useEffect(() => {
    if (isAnimationPaused) return undefined

    const currentRole = HERO_ROLES[roleIndex]
    let timer

    if (phase === 'init') {
      timer = setTimeout(() => {
        setPhase('typing')
        setCharCount(1)
      }, TYPE_START_DELAY_MS)
    } else if (phase === 'typing') {
      if (charCount < currentRole.length) {
        timer = setTimeout(() => setCharCount((c) => c + 1), TYPE_SPEED_MS)
      } else {
        timer = setTimeout(() => setPhase('pause-full'), 0)
      }
    } else if (phase === 'pause-full') {
      timer = setTimeout(() => setPhase('deleting'), COMPLETE_PAUSE_MS)
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        timer = setTimeout(() => setCharCount((c) => c - 1), DELETE_SPEED_MS)
      } else {
        timer = setTimeout(() => setPhase('pause-empty'), 0)
      }
    } else if (phase === 'pause-empty') {
      timer = setTimeout(() => {
        setRoleIndex((idx) => (idx + 1) % HERO_ROLES.length)
        setPhase('typing')
        setCharCount(1)
      }, BETWEEN_ROLES_MS)
    }

    return () => clearTimeout(timer)
  }, [isAnimationPaused, phase, charCount, roleIndex])

  const displayText = reducedMotion
    ? HERO_ROLES[0]
    : HERO_ROLES[roleIndex].slice(0, charCount)

  return (
    <div className="hero-role-row">
      {/* Stable accessible title for screen readers without per-character announcements */}
      <span className="sr-only">AI/ML &amp; Full-Stack Developer</span>

      <div className="hero-role-stage" aria-hidden="true">
        {/* Invisible sizer prevents AWS badge, bio, and CTAs from shifting */}
        <span className="hero-role-sizer">
          <span className="hero-role-prefix">&gt;_</span>{' '}
          <span>{LONGEST_ROLE}</span>
          <span className="hero-type-cursor is-placeholder">|</span>
        </span>

        <p className="hero-role-title hero-role-live">
          <span className="hero-role-prefix">&gt;_</span>{' '}
          <span className="hero-role-text">{displayText}</span>
          {!reducedMotion && (
            <span
              className={`hero-type-cursor${isAnimationPaused ? ' is-paused' : ''}`}
            />
          )}
        </p>
      </div>

      {!reducedMotion && (
        <button
          type="button"
          className="hero-role-pause"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={userPaused}
          aria-label={userPaused ? 'Resume role typing animation' : 'Pause role typing animation'}
          title={userPaused ? 'Resume animation' : 'Pause animation'}
        >
          {userPaused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}

function DefaultProfileOutput() {
  return (
    <div className="term-profile-block">
      <div className="term-line term-in">
        <span className="term-prompt" aria-hidden="true">$ </span>
        <span className="term-cmd-name">shivam</span>{' '}
        <span className="term-cmd-flag">--profile</span>
      </div>
      <div className="term-kv-list">
        {PROFILE_ROWS.map((row) => (
          <div key={row.key} className="term-kv-row">
            <span className="term-kv-key">{row.key}</span>
            <span className="term-kv-val">{row.val}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Floating 3D Glass Terminal ─────────────────────────────────────── */
function InteractiveTerminal({ reducedMotion }) {
  const [minimized, setMinimized] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  )
  const [showDefaultProfile, setShowDefaultProfile] = useState(true)
  const [lines, setLines] = useState([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [histIdx, setHistIdx] = useState(-1)
  const [typingFocus, setTypingFocus] = useState(false)

  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const shellRef = useRef(null)

  const rawRx = useMotionValue(0)
  const rawRy = useMotionValue(0)
  const rotateX = useSpring(rawRx, { stiffness: 190, damping: 24, mass: 0.6 })
  const rotateY = useSpring(rawRy, { stiffness: 190, damping: 24, mass: 0.6 })

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [lines, showDefaultProfile])

  const resetTilt = () => {
    rawRx.set(0)
    rawRy.set(0)
  }

  const handlePointerMove = (e) => {
    if (minimized || typingFocus || !isFinePointerAndMotionAllowed(reducedMotion)) return
    const sel = window.getSelection?.()
    if (sel && !sel.isCollapsed) {
      resetTilt()
      return
    }
    if (e.target.closest('button, input, textarea, form')) {
      resetTilt()
      return
    }
    const el = shellRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const py = ((e.clientY - rect.top) / rect.height) * 2 - 1
    rawRx.set(Math.max(-4, Math.min(4, -py * 4)))
    rawRy.set(Math.max(-4, Math.min(4, px * 4)))
  }

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return

    setInput('')
    setHistIdx(-1)

    if (cmd === 'clear') {
      setShowDefaultProfile(false)
      setLines([])
      setHistory([])
      return
    }

    setHistory((h) => [cmd, ...h.slice(0, 19)])

    if (cmd === 'resume') {
      window.open('/shivam_resume.pdf', '_blank', 'noopener,noreferrer')
      setLines((p) => [...p, { type: 'in', text: cmd }, { type: 'out', text: 'Opening shivam_resume.pdf...' }])
      return
    }

    if (cmd === 'github') {
      window.open('https://github.com/shivamsharma0906', '_blank', 'noopener,noreferrer')
      setLines((p) => [...p, { type: 'in', text: cmd }, { type: 'out', text: 'Opening github.com/shivamsharma0906...' }])
      return
    }

    const fn = COMMAND_HANDLERS[cmd]
    if (fn) {
      const out = fn().map((t) => ({ type: 'out', text: t }))
      setLines((p) => [...p, { type: 'in', text: cmd }, ...out])
    } else {
      setLines((p) => [
        ...p,
        { type: 'in', text: cmd },
        { type: 'out', text: `Command not found: "${cmd}". Type "help" for available commands.` },
      ])
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      const trimmed = input.trim().toLowerCase()
      if (!trimmed) return
      const matches = ALL_COMMAND_NAMES.filter((c) => c.startsWith(trimmed))
      if (matches.length > 0) {
        e.preventDefault()
        setInput(matches[0])
      }
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(histIdx + 1, history.length - 1)
      if (history[next] !== undefined) {
        setHistIdx(next)
        setInput(history[next])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = histIdx - 1
      if (next < 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        setHistIdx(next)
        setInput(history[next])
      }
    }
  }

  return (
    <Motion.div
      ref={shellRef}
      className={`hero-terminal${minimized ? ' is-minimized' : ''}`}
      initial={reducedMotion ? false : { opacity: 0.9, y: 22, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: 0.35, ease: EASE_OUT }}
      style={
        reducedMotion
          ? undefined
          : {
              transformPerspective: 1100,
              rotateX,
              rotateY,
            }
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onClick={() => !minimized && inputRef.current?.focus()}
    >
      <div className="terminal-reflection" aria-hidden="true" />

      <div className="terminal-header">
        <div className="terminal-dots" aria-hidden="true">
          <span /><span /><span />
        </div>
        <span className="terminal-title">
          <Terminal size={12} aria-hidden="true" />
          <span>shivam@portfolio — zsh</span>
        </span>
        <button
          type="button"
          className="terminal-toggle-btn"
          onClick={(e) => {
            e.stopPropagation()
            setMinimized((m) => !m)
            resetTilt()
          }}
          aria-expanded={!minimized}
          aria-label={minimized ? 'Open Terminal — interactive developer shell' : 'Minimize terminal to view 3D wireframe globe'}
          title={minimized ? 'Open Terminal' : 'Minimize Terminal'}
        >
          {minimized ? <Maximize2 size={12} aria-hidden="true" /> : <Minimize2 size={12} aria-hidden="true" />}
          <span>{minimized ? 'Open Terminal' : 'Minimize'}</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {!minimized && (
          <Motion.div
            key="terminal-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            style={{ overflow: 'hidden' }}
          >
            <div className="terminal-chips" aria-label="Quick terminal commands">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  className="terminal-chip"
                  onClick={(e) => {
                    e.stopPropagation()
                    run(cmd)
                    inputRef.current?.focus()
                  }}
                >
                  {cmd}
                </button>
              ))}
            </div>

            <div className="terminal-body" ref={bodyRef} aria-live="polite">
              {showDefaultProfile && <DefaultProfileOutput />}

              {lines.map((l, i) => (
                <div key={i} className={`term-line term-${l.type}`}>
                  {l.type === 'in' && <span className="term-prompt" aria-hidden="true">$ </span>}
                  <span>{l.text}</span>
                </div>
              ))}
            </div>

            <form
              className="term-input-row"
              onSubmit={(e) => {
                e.preventDefault()
                run(input)
              }}
            >
              <span className="term-prompt" aria-hidden="true">$</span>
              <input
                ref={inputRef}
                className="term-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  setTypingFocus(true)
                  resetTilt()
                }}
                onBlur={() => setTypingFocus(false)}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                placeholder='Type "help" to explore.'
                aria-label="Developer shell input"
              />
              <button type="submit" className="term-run-btn" aria-label="Run command">
                Run
              </button>
            </form>
          </Motion.div>
        )}
      </AnimatePresence>
    </Motion.div>
  )
}

/* ─── Hero Component ─────────────────────────────────────────────────── */
export default function Hero() {
  const heroRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const [heroInView, setHeroInView] = useState(true)

  /* Track hero viewport visibility to pause off-screen typewriter timers cleanly */
  useEffect(() => {
    const el = heroRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const obs = new IntersectionObserver(
      (entries) => setHeroInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.08 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  /* Scroll-based vertical depth parallax (max 15px name, 25px terminal) */
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const nameScrollY = useTransform(scrollYProgress, [0, 1], [0, -15])
  const terminalScrollY = useTransform(scrollYProgress, [0, 1], [0, -25])

  /* Pointer-driven 3D Name Parallax (zero React rerenders on mousemove) */
  const rawPx = useMotionValue(0)
  const rawPy = useMotionValue(0)
  const springCfg = { stiffness: 170, damping: 24, mass: 0.55 }
  const firstRx = useSpring(useTransform(rawPy, (v) => -v * 1.5), springCfg)
  const firstRy = useSpring(useTransform(rawPx, (v) => v * 2.2), springCfg)
  const firstX = useSpring(useTransform(rawPx, (v) => v * 3.2), springCfg)
  const firstY = useSpring(useTransform(rawPy, (v) => v * 2.4), springCfg)

  const lastRx = useSpring(useTransform(rawPy, (v) => -v * 2.0), springCfg)
  const lastRy = useSpring(useTransform(rawPx, (v) => v * 3.0), springCfg)
  const lastX = useSpring(useTransform(rawPx, (v) => v * 5.0), springCfg)
  const lastY = useSpring(useTransform(rawPy, (v) => v * 4.0), springCfg)

  const handleHeroPointerMove = (e) => {
    if (!isFinePointerAndMotionAllowed(reducedMotion)) return
    const el = heroRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    rawPx.set(Math.max(-1, Math.min(1, nx)))
    rawPy.set(Math.max(-1, Math.min(1, ny)))
  }

  const resetHeroParallax = () => {
    rawPx.set(0)
    rawPy.set(0)
  }

  const scrollTo = (id) => (e) => {
    e.preventDefault()
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="hero"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={resetHeroParallax}
    >
      <div className="hero-container">
        <div className="hero-layout">

          {/* ── Left (~55%): Editorial Identity, Typewriter Role, AWS Scholar & Magnetic CTAs ── */}
          <div className="hero-left">
            {/* 1. Availability (100–350ms subtle settle) */}
            <Motion.p
              className="hero-meta"
              initial={reducedMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.28, delay: 0.08, ease: EASE_OUT }}
            >
              <span className="hero-status-dot" aria-hidden="true" />
              <span>Available for Internships · Kolkata, India</span>
            </Motion.p>

            {/* 2. Monumental Syne 800 Name with Masked Entrance, Scroll Depth & 3D Pointer Parallax */}
            <Motion.div
              className="hero-name-depth"
              style={reducedMotion ? undefined : { y: nameScrollY }}
            >
              <h1 className="hero-name" aria-label="Shivam Sharma.">
                <span className="hero-name-mask">
                  <Motion.span
                    className="hero-name-mask-reveal"
                    initial={reducedMotion ? false : { y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.48, delay: 0.15, ease: EASE_OUT }}
                  >
                    <Motion.span
                      className="hero-name-line"
                      style={
                        reducedMotion
                          ? undefined
                          : { rotateX: firstRx, rotateY: firstRy, x: firstX, y: firstY }
                      }
                    >
                      Shivam
                    </Motion.span>
                  </Motion.span>
                </span>
                <span className="hero-name-mask">
                  <Motion.span
                    className="hero-name-mask-reveal"
                    initial={reducedMotion ? false : { y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
                  >
                    <Motion.span
                      className="hero-name-line hero-name-accent"
                      data-text="Sharma."
                      style={
                        reducedMotion
                          ? undefined
                          : { rotateX: lastRx, rotateY: lastRy, x: lastX, y: lastY }
                      }
                    >
                      Sharma.
                    </Motion.span>
                  </Motion.span>
                </span>
              </h1>
            </Motion.div>

            {/* 3. Dynamic Rotating Typewriter Title (starts at 450ms) */}
            <RoleTypewriter heroInView={heroInView} reducedMotion={Boolean(reducedMotion)} />

            {/* 4. AWS Achievement Badge (500–800ms) */}
            <Motion.a
              href="https://aws.amazon.com/about-aws/our-impact/scholars/"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-scholar-badge"
              initial={reducedMotion ? false : { y: 12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.35, delay: 0.5, ease: EASE_OUT }}
            >
              <svg className="hero-scholar-aws" viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <text x="5" y="21" fill="currentColor" fontFamily="'Instrument Sans', sans-serif" fontWeight="700" fontSize="20" letterSpacing="-0.5">aws</text>
                <path className="hero-aws-smile" d="M9 26.5C19.5 33 41 33 53 25.5" strokeWidth="2.6" strokeLinecap="round" />
                <path className="hero-aws-smile" d="M49.5 23.2L54.8 24.8L52.6 29.8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hero-scholar-text">
                AWS AI &amp; ML Scholar &apos;26 <span className="hero-scholar-sep" aria-hidden="true">·</span>{' '}
                <span className="hero-scholar-rank">Top 4,500 Globally</span>
                <span className="sr-only"> (opens official programme details in a new tab)</span>
              </span>
              <ArrowUpRight size={13} className="hero-scholar-ext" aria-hidden="true" />
            </Motion.a>

            {/* 5. Concise Readable Bio (LCP Element — zero opacity hiding) */}
            <Motion.p
              className="hero-bio"
              initial={reducedMotion ? false : { y: 12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.35, delay: 0.54, ease: EASE_OUT }}
            >
              I&apos;m a third-year Computer Science student at Techno Main Salt Lake, building full-stack applications and exploring machine learning, computer vision and intelligent automation.
            </Motion.p>

            {/* 6 & 7. Magnetic Primary CTAs + Verified Social Links (600–900ms) */}
            <Motion.div
              className="hero-actions-row"
              initial={reducedMotion ? false : { y: 14 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.35, delay: 0.6, ease: EASE_OUT }}
            >
              <div className="hero-ctas">
                <MagneticAnchor
                  href="#projects"
                  className="btn-primary hero-cta-btn"
                  onClick={scrollTo('#projects')}
                  reducedMotion={Boolean(reducedMotion)}
                >
                  <span>View My Work</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </MagneticAnchor>
                <MagneticAnchor
                  href="/shivam_resume.pdf"
                  className="btn-secondary hero-cta-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download Resume PDF for Shivam Sharma"
                  reducedMotion={Boolean(reducedMotion)}
                >
                  <Download size={13} aria-hidden="true" />
                  <span>Download Resume</span>
                </MagneticAnchor>
              </div>

              <div className="hero-socials" aria-label="Developer profiles">
                <MagneticAnchor
                  href="https://github.com/shivamsharma0906"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-link"
                  aria-label="GitHub profile"
                  title="GitHub"
                  reducedMotion={Boolean(reducedMotion)}
                >
                  <GitHubIcon size={17} />
                </MagneticAnchor>
                <MagneticAnchor
                  href="https://www.linkedin.com/in/shivam-sharma0906/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-link"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  reducedMotion={Boolean(reducedMotion)}
                >
                  <LinkedInIcon size={16} />
                </MagneticAnchor>
              </div>
            </Motion.div>
          </div>

          {/* ── Right (~45%): Spatial 3D Wireframe Stage + Floating Glass Terminal ── */}
          <Motion.div
            className="hero-right"
            style={reducedMotion ? undefined : { y: terminalScrollY }}
          >
            <InteractiveTerminal reducedMotion={Boolean(reducedMotion)} />
          </Motion.div>

        </div>
      </div>
    </section>
  )
}
