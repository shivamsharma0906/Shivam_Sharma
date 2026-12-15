import { useEffect, useState, type MouseEvent } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { ArrowRightIcon, ArrowUpRightIcon } from './ui/Icons'
import { Magnet } from './motion/Magnet'
import './Navbar.css'

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Focus', href: '#ai-ml-expertise' },
  { label: 'Experience', href: '#experience' },
  { label: 'GitHub', href: '#github-activity' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
] as const

type ThemeMode = 'day' | 'night'

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'night' || attr === 'day') return attr
  }
  return 'night'
}

export interface NavbarProps {
  revealStarted?: boolean
}

export default function Navbar({ revealStarted = true }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 })

  const applyThemeDom = (next: ThemeMode) => {
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', next === 'night' ? '#0B0B0D' : '#E6E8EA')
    }
    try {
      localStorage.setItem('portfolio-theme', next)
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }))
  }

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const next: ThemeMode = theme === 'day' ? 'night' : 'day'
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const startVt = (document as unknown as {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }).startViewTransition

    if (!prefersReduced && typeof startVt === 'function') {
      const rect = e.currentTarget.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const r = Math.hypot(
        Math.max(cx, window.innerWidth - cx),
        Math.max(cy, window.innerHeight - cy)
      )
      const root = document.documentElement.style
      root.setProperty('--theme-origin-x', `${Math.round(cx)}px`)
      root.setProperty('--theme-origin-y', `${Math.round(cy)}px`)
      root.setProperty('--theme-origin-r', `${Math.ceil(r)}px`)

      startVt.call(document, () => {
        applyThemeDom(next)
      })
      return
    }

    applyThemeDom(next)
  }

  useEffect(() => {
    let rafLock = 0
    const updateNavState = () => {
      rafLock = 0
      const scrollY = window.scrollY
      const nextScrolled = scrollY > 36
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))

      if (scrollY <= 10) {
        setActive((prev) => (prev === '' ? prev : ''))
        return
      }

      let current = ''
      for (const item of NAV_ITEMS) {
        const el = document.querySelector(item.href) as HTMLElement | null
        if (el && scrollY >= el.offsetTop - 150) current = item.label
      }
      setActive((prev) => (prev === current ? prev : current))
    }

    const onScroll = () => {
      if (!rafLock) {
        rafLock = window.requestAnimationFrame(updateNavState)
      }
    }

    rafLock = window.requestAnimationFrame(updateNavState)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (rafLock) window.cancelAnimationFrame(rafLock)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 960) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const scrollTo = (href: string) => {
    setMenuOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div className="rg-scroll-progress-track" aria-hidden="true">
        <motion.div className="rg-scroll-progress-bar" style={{ scaleX }} />
      </div>

      <header
        className={`rg-nav-shell${scrolled ? ' is-scrolled' : ''}${
          revealStarted ? ' is-revealed' : ' is-awaiting'
        }`}
      >
        <div className="rg-nav-inner">
          <Magnet strength={0.18}>
            <a
              className="rg-nav-logo"
              href="#hero"
              aria-label="Shivam Builds — Shivam Sharma, back to top"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('#hero')
              }}
            >
              <span className="rg-logo-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="rg-logo-word">SHIVAM</span>
            </a>
          </Magnet>

          <nav className="rg-nav-pill" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.label
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`rg-nav-link${isActive ? ' is-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollTo(item.href)
                  }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="rg-nav-active-bar"
                      className="rg-nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="rg-nav-actions">
            <button
              type="button"
              className="rg-theme-toggle"
              aria-pressed={theme === 'night'}
              title={`Switch to ${theme === 'day' ? 'Night' : 'Day'} theme`}
              onClick={toggleTheme}
            >
              <span className="rg-theme-icon-wrap" aria-hidden="true">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.18 }}
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                  >
                    {theme === 'day' ? <Sun size={12} /> : <Moon size={12} />}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>
                {theme === 'day' ? 'DAY' : 'NIGHT'}
                <span className="sr-only">
                  {' '}
                  — switch to {theme === 'day' ? 'night' : 'day'} theme
                </span>
              </span>
            </button>

            <Magnet strength={0.18}>
              <a
                href="/shivam_resume.pdf"
                className="rg-nav-resume"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Resume PDF (opens in a new tab)"
              >
                <span>Resume</span>
                <ArrowUpRightIcon />
              </a>
            </Magnet>

            <button
              type="button"
              className={`rg-nav-burger${menuOpen ? ' is-open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="rg-mobile-nav"
              onClick={() => setMenuOpen((p) => !p)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="rg-nav-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              id="rg-mobile-nav"
              className="rg-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="rg-nav-drawer-inner">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    type="button"
                    key={item.href}
                    className={`rg-nav-drawer-link${active === item.label ? ' is-active' : ''}`}
                    onClick={() => scrollTo(item.href)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span>{item.label}</span>
                    <ArrowRightIcon />
                  </motion.button>
                ))}
                <motion.a
                  href="/shivam_resume.pdf"
                  className="rg-nav-drawer-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: NAV_ITEMS.length * 0.04, duration: 0.26 }}
                >
                  <span>Resume PDF</span>
                  <ArrowUpRightIcon />
                </motion.a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
