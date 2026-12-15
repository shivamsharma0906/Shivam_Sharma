import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Download, Pause, Play, Terminal } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../BrandIcons'
import { ChamferPanel } from '../ui/ChamferPanel'
import { Tag } from '../ui/Tag'
import { SpecCard } from '../ui/SpecCard'
import { ArrowDownIcon, ArrowUpRightIcon, CrosshairMark } from '../ui/Icons'
import { DecryptedText } from '../motion/DecryptedText'
import { SplitTextReveal } from '../motion/SplitTextReveal'
import { Magnet } from '../motion/Magnet'
import { RainHeroWebGL, type RainHeroWebGLHandle } from './RainHeroWebGL'
import './RainHero.css'

/* ─── Verified Typewriter Roles & Timing (Preserved Verbatim) ─────────────── */
const HERO_ROLES = [
  'AI/ML & Full-Stack Developer',
  'AI/ML Student',
  'Full-Stack Developer',
  'Machine Learning Enthusiast',
  'Computer Vision Enthusiast',
  'Problem Solver',
] as const

const LONGEST_ROLE = HERO_ROLES.reduce<string>((a, b) => (b.length > a.length ? b : a), '')
const TYPE_START_DELAY_MS = 450
const TYPE_SPEED_MS = 75
const DELETE_SPEED_MS = 35
const COMPLETE_PAUSE_MS = 2000
const BETWEEN_ROLES_MS = 350

/* ─── Subtle Character Decoder delegated to shared DecryptedText ───────── */

/* ─── Verified Profile Facts (5 Interactive Technical Labels) ───────────── */
interface ProfileFact {
  id: string
  code: string
  label: string
  shortValue: string
  specs: string[]
  className: string
  leaderPath: string
  anchorX: number
  anchorY: number
}

const PROFILE_FACTS: ProfileFact[] = [
  {
    id: 'academics',
    code: '01',
    label: 'Academics',
    shortValue: 'B.Tech CSE (AI & ML) · Techno Main Salt Lake',
    specs: [
      'B.Tech CSE (AI & ML)',
      'Techno Main Salt Lake',
      'Third-Year · 2024 – 2028',
    ],
    className: 'is-acad',
    leaderPath: 'M 224 476 L 146 396 L 68 396',
    anchorX: 224,
    anchorY: 476,
  },
  {
    id: 'based-in',
    code: '02',
    label: 'Based In',
    shortValue: 'Kolkata, India',
    specs: [
      'Kolkata, India',
      'Remote & On-Site Ready',
      'IST (UTC+05:30)',
    ],
    className: 'is-base',
    leaderPath: 'M 140 612 L 96 580 L 68 580',
    anchorX: 140,
    anchorY: 612,
  },
  {
    id: 'current-project',
    code: '03',
    label: 'Current Project',
    shortValue: 'Upasthiti · Smart Attendance System',
    specs: [
      'Upasthiti',
      'Smart Attendance System',
      'React + Express + FastAPI + Hybrid RAG',
    ],
    className: 'is-proj',
    leaderPath: 'M 656 476 L 732 396 L 816 396',
    anchorX: 656,
    anchorY: 476,
  },
  {
    id: 'expertise',
    code: '04',
    label: 'Expertise',
    shortValue: 'AI/ML & Full-Stack Development',
    specs: [
      'AI/ML & Full-Stack Development',
      'Computer Vision & RAG',
      'Production Web Engineering',
    ],
    className: 'is-exp',
    leaderPath: 'M 776 632 L 798 612 L 816 612',
    anchorX: 776,
    anchorY: 632,
  },
  {
    id: 'availability',
    code: '05',
    label: 'Availability',
    shortValue: 'Open to Internships',
    specs: [
      'Open to Internships',
      'AI/ML & Full-Stack Roles',
      'AWS AI & ML Scholar 2026',
    ],
    className: 'is-avail',
    leaderPath: 'M 792 848 L 806 818 L 816 818',
    anchorX: 792,
    anchorY: 848,
  },
]

const PROFILE_ROWS = [
  { key: 'education', val: 'B.Tech CSE (AI & ML)' },
  { key: 'location', val: 'Kolkata, India' },
  { key: 'building', val: 'Upasthiti' },
  { key: 'focus', val: 'Applied Machine Learning' },
  { key: 'status', val: 'Open to Internships' },
] as const

const COMMAND_HANDLERS: Record<string, () => string[]> = {
  help: () => [
    'Commands: whoami · projects · upasthiti · skills · education · scholar · github · resume · contact · clear',
  ],
  whoami: () => [
    'Shivam Sharma — AI/ML & Full-Stack Developer',
    'Third-year B.Tech CSE (AI & ML) student at Techno Main Salt Lake, Kolkata.',
    'Building full-stack web apps and exploring ML, computer vision, and RAG systems.',
  ],
  projects: () => [
    '01  Upasthiti           · React, Node.js, FastAPI, PostgreSQL, Gemini RAG',
    '02  Juntoz              · React, Vite, Tailwind CSS, Framer Motion',
    '03  Navya               · React, Zustand, Firebase, Three.js',
    '04  Lift & Fit          · React, TypeScript, Vite, Recharts',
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
    'AWS AI & ML Scholars 2026 — Top 4,500 Globally (out of 100,000 learners)',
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
COMMAND_HANDLERS.stack = COMMAND_HANDLERS.skills!
COMMAND_HANDLERS.project = COMMAND_HANDLERS.projects!
COMMAND_HANDLERS.edu = COMMAND_HANDLERS.education!
COMMAND_HANDLERS.aws = COMMAND_HANDLERS.scholar!
COMMAND_HANDLERS.hello = COMMAND_HANDLERS.hi!
COMMAND_HANDLERS.hey = COMMAND_HANDLERS.hi!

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

/* ─── Role Typewriter (Preserves Static Crawlable Role & Reduced Motion) ── */
function RoleTypewriter({
  heroInView,
  staticMode,
}: {
  heroInView: boolean
  staticMode: boolean
}) {
  const [roleIndex, setRoleIndex] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [phase, setPhase] = useState<'init' | 'typing' | 'pause-full' | 'deleting' | 'pause-empty'>('init')
  const [userPaused, setUserPaused] = useState(false)
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  )

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const isAnimationPaused = staticMode || userPaused || tabHidden || !heroInView

  useEffect(() => {
    if (isAnimationPaused) return undefined
    const currentRole = HERO_ROLES[roleIndex] ?? HERO_ROLES[0]
    let timer: number

    if (phase === 'init') {
      timer = window.setTimeout(() => {
        setPhase('typing')
        setCharCount(1)
      }, TYPE_START_DELAY_MS)
    } else if (phase === 'typing') {
      if (charCount < currentRole.length) {
        timer = window.setTimeout(() => setCharCount((c) => c + 1), TYPE_SPEED_MS)
      } else {
        timer = window.setTimeout(() => setPhase('pause-full'), 0)
      }
    } else if (phase === 'pause-full') {
      timer = window.setTimeout(() => setPhase('deleting'), COMPLETE_PAUSE_MS)
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        timer = window.setTimeout(() => setCharCount((c) => c - 1), DELETE_SPEED_MS)
      } else {
        timer = window.setTimeout(() => setPhase('pause-empty'), 0)
      }
    } else {
      timer = window.setTimeout(() => {
        setRoleIndex((idx) => (idx + 1) % HERO_ROLES.length)
        setPhase('typing')
        setCharCount(1)
      }, BETWEEN_ROLES_MS)
    }

    return () => window.clearTimeout(timer)
  }, [isAnimationPaused, phase, charCount, roleIndex])

  const displayText = staticMode
    ? HERO_ROLES[0]
    : (HERO_ROLES[roleIndex] ?? HERO_ROLES[0]).slice(0, charCount)

  return (
    <div className="rg-role-row">
      <span className="sr-only">AI/ML &amp; Full-Stack Developer</span>
      <div className="rg-role-stage" aria-hidden="true">
        <span className="rg-role-sizer">
          <span className="rg-role-prefix">&gt;_</span> {LONGEST_ROLE}
          <span className="rg-type-cursor is-placeholder" />
        </span>
        <p className="rg-role-live">
          <span className="rg-role-prefix">&gt;_</span> {displayText}
          {!staticMode && (
            <span className={`rg-type-cursor${isAnimationPaused ? ' is-paused' : ''}`} />
          )}
        </p>
      </div>
      {!staticMode && (
        <button
          type="button"
          className="rg-role-pause"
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

export interface RainHeroProps {
  reducedMotion: boolean
  keyboardMode: boolean
  introDone: boolean
}

export function RainHero({ reducedMotion, keyboardMode, introDone }: RainHeroProps) {
  const staticMode = reducedMotion || keyboardMode
  const heroRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const webglRef = useRef<RainHeroWebGLHandle>(null)
  const portraitBoxRef = useRef<HTMLDivElement>(null)
  const portraitVisualRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const backdropScrollY = useTransform(heroScroll, [0, 1], ['0px', '88px'])
  const portraitScrollY = useTransform(heroScroll, [0, 1], ['0px', '42px'])
  const hudScrollY = useTransform(heroScroll, [0, 1], ['0px', '-18px'])

  const [heroInView, setHeroInView] = useState(true)
  const [slicesDropped, setSlicesDropped] = useState(staticMode)
  const entrancePlayedRef = useRef(staticMode)
  const [shellOpen, setShellOpen] = useState(false)
  const [lines, setLines] = useState<Array<{ type: 'in' | 'out'; text: string }>>([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)

  const [hoverFact, setHoverFact] = useState<ProfileFact | null>(null)
  const [tipPos, setTipPos] = useState({ x: 0, y: 0 })
  const [hoveredFactId, setHoveredFactId] = useState<string | null>(null)
  const [activeSpec, setActiveSpec] = useState<{
    fact: ProfileFact
    x: number
    y: number
  } | null>(null)
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null)

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  )

  const [isNight, setIsNight] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'night'
      : false
  )

  /* Sync Day/Night state to WebGL shader uniform smoothly */
  useEffect(() => {
    const syncTheme = () => {
      setIsNight(document.documentElement.getAttribute('data-theme') === 'night')
    }
    syncTheme()
    window.addEventListener('themechange', syncTheme)
    return () => window.removeEventListener('themechange', syncTheme)
  }, [])

  /* IntersectionObserver: pause WebGL & rAF off-screen */
  useEffect(() => {
    const el = heroRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const obs = new IntersectionObserver(
      (entries) => setHeroInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  /* 1440x900 Scaled Background Art Stage Math + Wordmark Sizing */
  useEffect(() => {
    const updateFrameLayout = () => {
      const el = heroRef.current
      if (!el) return
      const vw = el.clientWidth || window.innerWidth
      const vh = el.clientHeight || window.innerHeight
      setIsMobileViewport(window.innerWidth <= 640)

      const W = 1440
      const H = 900
      const ar = vw / Math.max(1, vh)
      let s: number
      let fx: number
      let fy: number

      if (ar >= 1.05) {
        s = vw / W
        fx = 0
        fy = ar > W / H ? 0 : Math.max(-40, (vh - H * s) * 0.35)
      } else {
        s = Math.max(0.32, vw / W)
        fx = vw / 2 - 720 * s
        fy = 10
      }

      let wmf = 240
      if (vw >= 1024) {
        const band = frameRef.current?.querySelector('.rg-wm-band') as HTMLElement | null
        if (band && band.offsetWidth > 0) {
          const currentFs = parseFloat(getComputedStyle(band).fontSize) || wmf
          wmf = Math.round(currentFs * (1320 / band.offsetWidth))
        }
      }

      const st = el.style
      st.setProperty('--s', s.toFixed(4))
      st.setProperty('--fx', `${fx.toFixed(1)}px`)
      st.setProperty('--fy', `${fy.toFixed(1)}px`)
      st.setProperty('--wmf', `${wmf}px`)
      st.setProperty('--wmx', '60px')
      st.setProperty('--wmy', '76px')
    }

    updateFrameLayout()
    window.addEventListener('resize', updateFrameLayout, { passive: true })
    return () => window.removeEventListener('resize', updateFrameLayout)
  }, [])

  /* Full Rain-Gear Entrance Sequence (~0.9-1.4s): 6-Slice Typography + Chevrons + Brightness Portrait + Connectors + Staggered HUD */
  const showSlices = !staticMode && !slicesDropped
  useEffect(() => {
    if (staticMode || !introDone || entrancePlayedRef.current) return undefined
    entrancePlayedRef.current = true

    const heroEl = heroRef.current
    const frame = frameRef.current
    if (!heroEl || !frame) return undefined

    // 1. Wordmark 6-band slice glitch assembly (desktop .rg-wm AND mobile .rg-mobile-portrait-wm)
    const baseBands = heroEl.querySelectorAll<HTMLElement>('.rg-wm-base')
    baseBands.forEach((base) => {
      base.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 1,
        delay: 400,
        fill: 'backwards',
      })
    })

    const slices = heroEl.querySelectorAll<HTMLElement>('.rg-wm-band.is-slice')
    slices.forEach((slice, i) => {
      const bandIdx = i % 6
      const offset = (bandIdx % 2 ? 1 : -1) * (40 + ((bandIdx * 23) % 85))
      slice.animate(
        [
          { transform: `translateX(${offset}px)`, opacity: 0 },
          { transform: `translateX(${-offset * 0.25}px)`, opacity: 1, offset: 0.6 },
          { transform: 'translateX(0)', opacity: 1 },
        ],
        {
          duration: 360,
          delay: 45 + Math.random() * 18 * bandIdx,
          fill: 'backwards',
          easing: 'steps(5, end)',
        }
      )
    })

    // 2. Portrait brightness/contrast entrance reveal (matches rain-gear.html)
    portraitVisualRef.current?.animate(
      [
        { opacity: 0, filter: 'brightness(1.9) contrast(0.6)' },
        { opacity: 1, filter: 'brightness(1) contrast(1)' },
      ],
      { duration: 420, delay: 110, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }
    )

    // 3. Red chevrons slide from left and top-right
    frame.querySelector('#rg-chev-l')?.animate(
      [{ translate: '-420px 0' }, { translate: '0 0' }],
      { duration: 520, delay: 140, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    )
    frame.querySelector('#rg-chev-tr')?.animate(
      [{ translate: '420px 0' }, { translate: '0 0' }],
      { duration: 520, delay: 190, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    )

    // 4. Staggered HUD reveal across glass cutouts, intro lines, CTAs, callouts, and terminal block
    const selectors = [
      '.rg-wm-glass',
      '.rg-hero-deco',
      '.rg-intro-panel-anim',
      '.rg-stagger-line',
      '.rg-callout-node',
      '.rg-facts-bar',
      '.rg-profile-panel-anim',
    ]
    let stepIdx = 0
    selectors.forEach((sel) => {
      heroEl.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        el.animate(
          [
            { opacity: 0, translate: '0 10px' },
            { opacity: 1, translate: '0 0' },
          ],
          {
            duration: 820,
            delay: 160 + stepIdx * 55,
            fill: 'backwards',
            easing: 'cubic-bezier(0.16, 0.84, 0.24, 1)',
          }
        )
        stepIdx++
      })
    })

    const dropTimer = window.setTimeout(() => setSlicesDropped(true), 520)
    return () => window.clearTimeout(dropTimer)
  }, [introDone, staticMode])

  /* Real 3D Multi-Layer Camera Parallax (~0.6s settle: 1 - exp(-dt/220)) */
  const plxRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, raf: 0, running: false, lastT: 0 })
  const plxNodesRef = useRef<HTMLElement[] | null>(null)

  const applyParallaxToDom = (cx: number, cy: number) => {
    const heroEl = heroRef.current
    if (!heroEl) return
    if (!plxNodesRef.current) {
      plxNodesRef.current = Array.from(heroEl.querySelectorAll<HTMLElement>('[data-plx]'))
    }
    const k = Math.min(1, Math.max(0.55, window.innerWidth / 1440))
    const rx = (-cy * 2.2 * k).toFixed(3)
    const ry = (cx * 2.6 * k).toFixed(3)

    for (const node of plxNodesRef.current) {
      const d = Number(node.dataset.plx || 0) * k
      const z = Number(node.dataset.plxZ || 0)
      const dx = (-cx * d).toFixed(2)
      const dy = (-cy * d * 0.72).toFixed(2)
      if (z !== 0) {
        node.style.transform = `translate3d(${dx}px, ${dy}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`
      } else {
        node.style.translate = `${dx}px ${dy}px`
      }
    }
  }

  useEffect(() => {
    if (staticMode || !heroInView) {
      if (plxRef.current.raf) {
        window.cancelAnimationFrame(plxRef.current.raf)
        plxRef.current.raf = 0
        plxRef.current.running = false
      }
      plxRef.current.cx = 0
      plxRef.current.cy = 0
      plxRef.current.tx = 0
      plxRef.current.ty = 0
      applyParallaxToDom(0, 0)
    }
  }, [staticMode, heroInView])

  const nudgeParallax = (clientX: number, clientY: number) => {
    if (staticMode || !heroInView || !heroRef.current) return
    const rect = heroRef.current.getBoundingClientRect()
    const nx = ((clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
    const ny = ((clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
    const p = plxRef.current
    p.tx = Math.max(-1, Math.min(1, nx))
    p.ty = Math.max(-1, Math.min(1, ny))

    if (!p.running) {
      p.running = true
      p.lastT = performance.now()
      const step = (now: number) => {
        const cur = plxRef.current
        const dt = Math.max(0, Math.min(64, now - cur.lastT))
        cur.lastT = now
        const a = 1 - Math.exp(-dt / 220)
        cur.cx = Math.max(-1, Math.min(1, cur.cx + (cur.tx - cur.cx) * a))
        cur.cy = Math.max(-1, Math.min(1, cur.cy + (cur.ty - cur.cy) * a))

        applyParallaxToDom(cur.cx, cur.cy)

        if (Math.abs(cur.tx - cur.cx) > 0.0005 || Math.abs(cur.ty - cur.cy) > 0.0005) {
          cur.raf = window.requestAnimationFrame(step)
        } else {
          cur.running = false
          cur.raf = 0
        }
      }
      p.raf = window.requestAnimationFrame(step)
    }
  }

  /* Pointer tracking across Hero & Transparent Portrait */
  const touchDownRef = useRef(false)
  const feedPortraitTrail = (clientX: number, clientY: number) => {
    if (staticMode || !heroInView || !portraitBoxRef.current) return
    const rect = portraitBoxRef.current.getBoundingClientRect()
    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    ) {
      const nx = (clientX - rect.left) / Math.max(1, rect.width)
      const ny = (clientY - rect.top) / Math.max(1, rect.height)
      webglRef.current?.addPoint(nx, ny)
    } else {
      webglRef.current?.resetPointer()
    }
  }

  /* Open / close SpecCard */
  const openFactSpec = (fact: ProfileFact, triggerEl: HTMLButtonElement) => {
    activeTriggerRef.current = triggerEl
    const rect = triggerEl.getBoundingClientRect()
    const x = Math.min(Math.max(12, rect.left), window.innerWidth - 296)
    const y = Math.min(Math.max(12, rect.bottom + 8), window.innerHeight - 220)
    setActiveSpec({ fact, x, y })
    setHoverFact(null)
  }

  /* Terminal handlers */
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [lines, shellOpen])

  const runShell = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    setInput('')
    setHistIdx(-1)

    if (cmd === 'clear') {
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
      const out = fn().map((t) => ({ type: 'out' as const, text: t }))
      setLines((p) => [...p, { type: 'in', text: cmd }, ...out])
    } else {
      setLines((p) => [
        ...p,
        { type: 'in', text: cmd },
        { type: 'out', text: `Command not found: "${cmd}". Type "help" for available commands.` },
      ])
    }
  }

  const handleShellKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      const trimmed = input.trim().toLowerCase()
      if (!trimmed) return
      const matches = ALL_COMMAND_NAMES.filter((c) => c.startsWith(trimmed))
      if (matches[0]) {
        e.preventDefault()
        setInput(matches[0])
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(histIdx + 1, history.length - 1)
      if (history[next] !== undefined) {
        setHistIdx(next)
        setInput(history[next] ?? '')
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = histIdx - 1
      if (next < 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        setHistIdx(next)
        setInput(history[next] ?? '')
      }
    }
  }

  const scrollTo = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const highlightedId = hoveredFactId || activeSpec?.fact.id || null
  const awaitingReveal = !staticMode && !introDone

  return (
    <section
      id="hero"
      ref={heroRef}
      className={awaitingReveal ? 'is-awaiting-reveal' : undefined}
      aria-label="Shivam Builds hero"
      onPointerMove={(e) => {
        if (staticMode) return
        if (e.pointerType === 'mouse' || touchDownRef.current) {
          nudgeParallax(e.clientX, e.clientY)
          feedPortraitTrail(e.clientX, e.clientY)
        }
      }}
      onPointerDown={(e) => {
        touchDownRef.current = true
        if (e.pointerType !== 'mouse' && !staticMode) {
          webglRef.current?.resetPointer()
          feedPortraitTrail(e.clientX, e.clientY)
        }
      }}
      onPointerUp={() => {
        touchDownRef.current = false
      }}
      onPointerCancel={() => {
        touchDownRef.current = false
        webglRef.current?.resetPointer()
      }}
      onPointerLeave={() => {
        touchDownRef.current = false
        setHoverFact(null)
        setHoveredFactId(null)
        webglRef.current?.resetPointer()
        if (!staticMode && heroRef.current) {
          const r = heroRef.current.getBoundingClientRect()
          nudgeParallax(r.left + r.width / 2, r.top + r.height / 2)
        }
      }}
    >
      {/* ── Layer 1: Scaled 1440x900 Rain Gear Background Art Stage (Behind Portrait) ── */}
      <motion.div
        className="rg-hero-art-backdrop"
        aria-hidden="true"
        style={!staticMode ? { y: backdropScrollY } : undefined}
      >
        <div ref={frameRef} className="rg-hero-frame">
          <svg className="rg-chev" id="rg-chev-tr" viewBox="0 0 1440 900" data-plx="24" data-plx-z="-45">
            <polygon points="560,-400 723,-400 1515,195 1352,195" />
          </svg>
          <svg className="rg-chev" id="rg-chev-l" viewBox="0 0 1440 900" data-plx="24" data-plx-z="-45">
            <polygon points="-54,462 101,462 281,642 281,660 -60,926 -60,792 134,636" />
          </svg>

          <div className="rg-wm" data-plx="14" data-plx-z="-140">
            <div className="rg-wm-band rg-wm-base">SHIVAM</div>
            {showSlices &&
              Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rg-wm-band is-slice"
                  style={{
                    clipPath: `inset(${((idx / 6) * 100).toFixed(2)}% 0 ${(100 - ((idx + 1) / 6) * 100).toFixed(2)}% 0)`,
                  }}
                >
                  SHIVAM
                </div>
              ))}
            <div className="rg-wm-glass is-g1" data-plx="9" />
            <div className="rg-wm-glass is-g2" data-plx="9">
              <span className="rg-wm-glass-hatch" />
            </div>
          </div>

          <svg className="rg-hero-deco" viewBox="0 0 1440 900" data-plx="18" data-plx-z="-25">
            <line x1="282" y1="626" x2="462" y2="497" strokeOpacity="0.45" />
            <g strokeWidth="1.2" strokeOpacity="0.72">
              <g transform="translate(265 83)">
                <circle r="7" />
                <path d="M-13 0H13M0-13V13" />
              </g>
              <g transform="translate(1030 215)">
                <circle r="7" />
                <path d="M-13 0H13M0-13V13" />
              </g>
              <g transform="translate(1310 618)">
                <circle r="7" />
                <path d="M-13 0H13M0-13V13" />
              </g>
            </g>
          </svg>
        </div>
      </motion.div>

      {/* ── Layer 2: Transparent Layered Portrait Stage (Right Side Desktop, Flush Bottom) ── */}
      <motion.div
        className="rg-portrait-backdrop"
        data-plx="-5"
        data-plx-z="40"
        style={!staticMode ? { y: portraitScrollY } : undefined}
      >
        <div className="rg-mobile-portrait-wm" aria-hidden="true">
          <div className="rg-wm-band rg-wm-base">SHIVAM</div>
          {showSlices &&
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`mob-${idx}`}
                className="rg-wm-band is-slice"
                style={{
                  clipPath: `inset(${((idx / 6) * 100).toFixed(2)}% 0 ${(100 - ((idx + 1) / 6) * 100).toFixed(2)}% 0)`,
                }}
              >
                SHIVAM
              </div>
            ))}
        </div>
        <div
          ref={portraitBoxRef}
          className="rg-portrait-box"
        >
          <div ref={portraitVisualRef} className="rg-portrait-visual">
            <RainHeroWebGL
              ref={webglRef}
              srcA={isMobileViewport ? '/portraits/shivam-portrait-mobile.webp' : '/portraits/shivam-portrait-desktop.webp'}
              srcB={isMobileViewport ? '/portraits/shivam-portrait-mobile-alt.webp' : '/portraits/shivam-portrait-desktop-alt.webp'}
              srcSetA="/portraits/shivam-portrait-mobile.webp 560w, /portraits/shivam-portrait-desktop.webp 864w"
              sizes="(max-width: 640px) 88vw, (max-width: 1023px) 62vw, 44vw"
              alt="Portrait of Shivam Sharma, AI/ML and full-stack developer based in Kolkata, India"
              width={864}
              height={1104}
              active={heroInView}
              staticMode={staticMode}
              isNight={isNight}
              className="rg-hero-portrait-webgl"
            />

            {/* ── Layer 4: Interactive Technical Callout Labels + Connectors (>= 1024px) ── */}
            <div
              className={`rg-callout-layer${introDone ? ' is-entered' : ''}`}
              role="group"
              aria-label="Profile technical labels"
              data-plx="12"
            >
              <svg className="rg-callout-svg" viewBox="0 0 864 1104" aria-hidden="true">
                {PROFILE_FACTS.map((fact) => {
                  const isLit = highlightedId === fact.id
                  return (
                    <Fragment key={fact.id}>
                      <path
                        d={fact.leaderPath}
                        className={`rg-leader-path${isLit ? ' is-active' : ''}`}
                      />
                      <circle
                        cx={fact.anchorX}
                        cy={fact.anchorY}
                        r={isLit ? 7 : 5}
                        className={`rg-anchor-dot${isLit ? ' is-active' : ''}`}
                      />
                      <circle
                        cx={fact.anchorX}
                        cy={fact.anchorY}
                        r="14"
                        className={`rg-anchor-halo${isLit ? ' is-active' : ''}`}
                      />
                    </Fragment>
                  )
                })}
              </svg>

              {PROFILE_FACTS.map((fact, idx) => (
                <div
                  key={fact.id}
                  className={`rg-callout-node ${fact.className}${highlightedId === fact.id ? ' is-active' : ''}`}
                >
                  <Tag
                    as="button"
                    tone={activeSpec?.fact.id === fact.id ? 'dark' : 'red'}
                    aria-expanded={activeSpec?.fact.id === fact.id}
                    onMouseEnter={(e) => {
                      setHoveredFactId(fact.id)
                      if (staticMode) return
                      setHoverFact(fact)
                      setTipPos({ x: e.clientX + 14, y: e.clientY + 14 })
                    }}
                    onMouseMove={(e) => {
                      if (!staticMode && hoverFact) {
                        setTipPos({ x: e.clientX + 14, y: e.clientY + 14 })
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredFactId((prev) => (prev === fact.id ? null : prev))
                      setHoverFact(null)
                    }}
                    onFocus={() => setHoveredFactId(fact.id)}
                    onBlur={() => setHoveredFactId((prev) => (prev === fact.id ? null : prev))}
                    onClick={(e) => openFactSpec(fact, e.currentTarget)}
                  >
                    <DecryptedText
                      text={`${fact.code} / ${fact.label}`}
                      trigger={introDone}
                      staticMode={staticMode}
                      delayMs={180 + idx * 70}
                    />
                  </Tag>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Layer 3: Foreground Left HUD Column ── */}
      <motion.div className="rg-hero-container" style={!staticMode ? { y: hudScrollY } : undefined}>
        <div className="rg-hero-left" data-plx="6">
          <ChamferPanel
            variant="glass"
            chamfer="lg"
            elevated
            className="rg-intro-panel-anim"
            innerClassName="rg-intro-panel-inner"
          >
            <CrosshairMark size={20} className="rg-intro-xh" />

            <div className="rg-intro-eyebrow-row rg-stagger-line">
              <a
                href="https://aws.amazon.com/about-aws/our-impact/scholars/"
                target="_blank"
                rel="noopener noreferrer"
                className="rg-scholar-link"
              >
                <DecryptedText
                  text="AWS AI & ML Scholar '26 · Top 4,500 Globally"
                  trigger={introDone}
                  staticMode={staticMode}
                  delayMs={120}
                />
                <ArrowUpRightIcon />
                <span className="sr-only"> (opens official programme details in a new tab)</span>
              </a>

              <span className="rg-avail-pill">
                <span className="rg-avail-dot" aria-hidden="true" />
                <span>Available for Internships · Kolkata, India</span>
              </span>
            </div>

            <h1 className="rg-hero-h1 rg-stagger-line">
              {!staticMode && introDone ? (
                <SplitTextReveal
                  text="Shivam Sharma."
                  mode="chars"
                  trigger="immediate"
                  delay={0.14}
                  stagger={0.024}
                  accentFromWord="Sharma."
                  accentClassName="rg-hero-h1-accent"
                />
              ) : (
                <>
                  Shivam <span className="rg-hero-h1-accent">Sharma.</span>
                </>
              )}
            </h1>

            <div className="rg-stagger-line">
              <RoleTypewriter heroInView={heroInView} staticMode={staticMode} />
            </div>

            <p className="rg-hero-bio rg-stagger-line">
              I&apos;m a third-year Computer Science student at Techno Main Salt Lake, building full-stack applications and exploring machine learning, computer vision and intelligent automation.
            </p>

            <div className="rg-hero-actions rg-stagger-line">
              <div className="rg-hero-ctas">
                <Magnet disabled={staticMode} strength={0.22}>
                  <a
                    href="#projects"
                    className="btn-primary rg-cta-primary"
                    onClick={scrollTo('#projects')}
                  >
                    <span>View My Work</span>
                    <ArrowUpRightIcon />
                  </a>
                </Magnet>
                <Magnet disabled={staticMode} strength={0.22}>
                  <a
                    href="/shivam_resume.pdf"
                    className="btn-secondary rg-cta-secondary"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Download Resume PDF for Shivam Sharma"
                  >
                    <Download size={13} aria-hidden="true" />
                    <span>Download Resume</span>
                  </a>
                </Magnet>
              </div>

              <div className="rg-hero-socials" aria-label="Developer profiles">
                <Magnet disabled={staticMode} strength={0.3}>
                  <a
                    href="https://github.com/shivamsharma0906"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-social-btn"
                    aria-label="GitHub profile"
                    title="GitHub"
                  >
                    <GitHubIcon size={16} />
                  </a>
                </Magnet>
                <Magnet disabled={staticMode} strength={0.3}>
                  <a
                    href="https://www.linkedin.com/in/shivam-sharma0906/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-social-btn"
                    aria-label="LinkedIn profile"
                    title="LinkedIn"
                  >
                    <LinkedInIcon size={15} />
                  </a>
                </Magnet>
              </div>
            </div>
          </ChamferPanel>

          {/* < 1024px Horizontal Profile Fact Chip Bar (Never Hidden) */}
          <div className="rg-facts-bar rg-stagger-line" role="group" aria-label="Profile quick specifications">
            {PROFILE_FACTS.map((fact) => (
              <Tag
                key={fact.id}
                as="button"
                tone={activeSpec?.fact.id === fact.id ? 'dark' : 'red'}
                aria-expanded={activeSpec?.fact.id === fact.id}
                onClick={(e) => openFactSpec(fact, e.currentTarget)}
              >
                {`${fact.code} / ${fact.label}`}
              </Tag>
            ))}
          </div>

          {/* Dark --panel Profile Spec & Collapsible [RUN SHELL] Block */}
          <ChamferPanel
            variant="dark"
            chamfer="md"
            hatch
            elevated
            className="rg-profile-panel-anim"
            innerClassName="rg-profile-panel-inner"
          >
            <div className="rg-hint-row">
              <p className="rg-hint-text">
                <span className="rg-hint-red">
                  {isMobileViewport ? 'Tap or drag portrait to unmask' : 'Hover portrait to unmask'}
                </span>
                <span aria-hidden="true">/</span>
                <span>Scroll</span>
                <ArrowDownIcon />
              </p>

              <button
                type="button"
                className={`rg-shell-toggle${shellOpen ? ' is-open' : ''}`}
                aria-expanded={shellOpen}
                aria-controls="rg-hero-shell"
                onClick={() => {
                  setShellOpen((o) => {
                    const next = !o
                    if (next) window.setTimeout(() => inputRef.current?.focus(), 60)
                    return next
                  })
                }}
              >
                <Terminal size={11} aria-hidden="true" />
                <span>{shellOpen ? '[CLOSE SHELL]' : '[RUN SHELL]'}</span>
              </button>
            </div>

            <div className="rg-profile-cmd">
              <span className="rg-profile-cmd-prompt">$</span> shivam --profile
            </div>

            <div className="rg-profile-kv">
              {PROFILE_ROWS.map((row) => (
                <div key={row.key} className="rg-kv-row">
                  <span className="rg-kv-key">{row.key}:</span>
                  <span className="rg-kv-val">{row.val}</span>
                </div>
              ))}
            </div>

            {shellOpen && (
              <div id="rg-hero-shell" className="rg-shell-drawer">
                <div className="rg-shell-chips" aria-label="Quick terminal commands">
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      className="rg-shell-chip"
                      onClick={() => {
                        runShell(cmd)
                        inputRef.current?.focus()
                      }}
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                {lines.length > 0 && (
                  <div className="rg-shell-output" ref={bodyRef} aria-live="polite">
                    {lines.map((l, idx) => (
                      <div key={idx} className={`rg-shell-line is-${l.type}`}>
                        {l.type === 'in' ? `$ ${l.text}` : l.text}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  className="rg-shell-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    runShell(input)
                  }}
                >
                  <span className="rg-profile-cmd-prompt" aria-hidden="true">$</span>
                  <input
                    ref={inputRef}
                    className="rg-shell-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleShellKeyDown}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="off"
                    placeholder='Type "help" to explore...'
                    aria-label="Developer shell input"
                  />
                  <button type="submit" className="rg-shell-run">
                    Run
                  </button>
                </form>
              </div>
            )}
          </ChamferPanel>
        </div>
      </motion.div>

      {/* Hover Tooltip for Pointer Users */}
      {hoverFact && !staticMode && (
        <div
          className="rg-hover-tip is-on"
          style={{ transform: `translate(${tipPos.x}px, ${tipPos.y}px)` }}
          aria-hidden="true"
        >
          <b>{`${hoverFact.code} / ${hoverFact.label}`}</b>
          <span>
            {hoverFact.shortValue}
            <em>[specs]</em>
          </span>
        </div>
      )}

      {/* Accessible Spec Card Dialog */}
      <SpecCard
        open={Boolean(activeSpec)}
        title={activeSpec ? `${activeSpec.fact.code} / ${activeSpec.fact.label}` : ''}
        specs={activeSpec ? activeSpec.fact.specs : []}
        onClose={() => setActiveSpec(null)}
        returnFocusRef={activeTriggerRef}
        className="rg-hero-spec-dialog"
        style={
          activeSpec
            ? ({ left: `${activeSpec.x}px`, top: `${activeSpec.y}px` } as CSSProperties)
            : undefined
        }
      />
    </section>
  )
}
