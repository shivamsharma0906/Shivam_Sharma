import { useState, useEffect } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, ArrowRight, ExternalLink } from 'lucide-react'
import './Navbar.css'

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Focus', href: '#ai-ml-expertise' },
  { label: 'GitHub', href: '#github-activity' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    return (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'dark'
  })

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem('portfolio-theme', next)
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }))
  }

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY
      setScrolled(scrollY > 36)

      let current = ''
      for (const item of NAV_ITEMS) {
        const el = document.querySelector(item.href)
        if (el && window.scrollY >= el.offsetTop - 150) current = item.label
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const scrollTo = (href) => {
    setMenuOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <header className={`nav-shell${scrolled ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          {/* Custom SS Monogram & Wordmark */}
          <a
            className="nav-logo"
            href="#hero"
            aria-label="Shivam Sharma — Back to top"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#hero')
            }}
          >
            <span className="nav-monogram" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="1" y="1" width="30" height="30" rx="6" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.2" />
                <path d="M1 7V3C1 1.895 1.895 1 3 1H7" stroke="var(--accent-cyan)" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M25 31H29C30.105 31 31 30.105 31 29V25" stroke="var(--accent-violet)" strokeWidth="1.6" strokeLinecap="round" />
                <text x="16" y="20.5" textAnchor="middle" fill="currentColor" fontFamily="'Syne', sans-serif" fontWeight="700" fontSize="13" letterSpacing="-0.5">SS</text>
              </svg>
            </span>
            <span className="nav-wordmark">
              Shivam<span className="nav-wordmark-dot">.</span>
            </span>
          </a>

          {/* Desktop links with animated active indicator */}
          <nav className="nav-links-desktop" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.label
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`nav-link${isActive ? ' active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollTo(item.href)
                  }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <Motion.span
                      layoutId="nav-active-line"
                      className="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              )
            })}
          </nav>

          {/* Actions */}
          <div className="nav-actions">
            <a
              href="/shivam_resume.pdf"
              className="nav-resume"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download resume PDF"
            >
              <span>Resume</span>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 10L10 2M10 2H4M10 2v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

              <button
                type="button"
                className="nav-theme-toggle"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
              </button>

            <button
              type="button"
              className={`nav-hamburger${menuOpen ? ' open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((p) => !p)}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer with smooth Framer Motion transition */}
      <AnimatePresence>
        {menuOpen && (
          <Motion.div
            className="nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="nav-drawer-inner">
              {NAV_ITEMS.map((item) => (
                <button
                  type="button"
                  key={item.href}
                  className={`nav-drawer-link${active === item.label ? ' active' : ''}`}
                  onClick={() => scrollTo(item.href)}
                  aria-label={`Navigate to ${item.label}`}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ))}
              <a
                href="/shivam_resume.pdf"
                className="nav-drawer-link"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <span>Resume</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
