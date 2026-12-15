import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import { HeroLoader } from './components/hero/HeroLoader'
import { RainHero } from './components/hero/RainHero'
import { ChevronDivider } from './components/ui/ChevronDivider'
import { TopographicThreadsCanvas } from './components/motion/TopographicThreadsCanvas'

const About = lazy(() => import('./components/About'))
const AiMlExpertise = lazy(() => import('./components/AiMlExpertise'))
const Experience = lazy(() => import('./components/Experience'))
const GitHubActivity = lazy(() => import('./components/GitHubActivity'))
const Projects = lazy(() => import('./components/Projects'))
const Skills = lazy(() => import('./components/Skills'))
const Contact = lazy(() => import('./components/Contact'))
const Footer = lazy(() => import('./components/Footer'))
const Chatbot = lazy(() => import('./components/Chatbot'))

function scheduleIdle(cb: () => void, timeoutMs: number) {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(cb, { timeout: timeoutMs })
    return () => window.cancelIdleCallback(id)
  }
  const timer = globalThis.setTimeout(cb, timeoutMs)
  return () => globalThis.clearTimeout(timer)
}

function App() {
  const [mountSections, setMountSections] = useState(() =>
    typeof window !== 'undefined'
      ? Boolean(window.location.hash && window.location.hash !== '#hero')
      : false
  )
  const [mountChatbot, setMountChatbot] = useState(false)

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )
  const [keyboardMode, setKeyboardMode] = useState(false)
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    if (window.location.hash && window.location.hash !== '#hero') return true
    return false
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onMq)

    // Only treat Tab navigation outside form inputs as keyboard-only mode,
    // and restore interactive pointer motion on real mouse movement.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      setKeyboardMode(true)
    }

    let lastMouseX = -1
    let lastMouseY = -1
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (lastMouseX < 0) {
        lastMouseX = e.clientX
        lastMouseY = e.clientY
        return
      }
      if (Math.hypot(e.clientX - lastMouseX, e.clientY - lastMouseY) > 4) {
        lastMouseX = e.clientX
        lastMouseY = e.clientY
        setKeyboardMode(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      mq.removeEventListener('change', onMq)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  useEffect(() => {
    const cancelSectionsTimer = window.setTimeout(() => {
      scheduleIdle(() => setMountSections(true), 500)
    }, 3600)
    const cancelChat = window.setTimeout(() => setMountChatbot(true), 4200)

    const onFirstInteraction = () => {
      setMountSections(true)
      setMountChatbot(true)
    }
    window.addEventListener('scroll', onFirstInteraction, { once: true, passive: true })
    window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true })
    window.addEventListener('keydown', onFirstInteraction, { once: true, passive: true })
    window.addEventListener('hashchange', onFirstInteraction, { once: true })

    return () => {
      window.clearTimeout(cancelSectionsTimer)
      window.clearTimeout(cancelChat)
      window.removeEventListener('scroll', onFirstInteraction)
      window.removeEventListener('pointerdown', onFirstInteraction)
      window.removeEventListener('keydown', onFirstInteraction)
      window.removeEventListener('hashchange', onFirstInteraction)
    }
  }, [])

  const handleRevealStart = useCallback(() => {
    setIntroDone(true)
  }, [])

  const handleLoaderComplete = useCallback(() => {
    setIntroDone(true)
  }, [])

  const effectiveReveal = introDone || reducedMotion || keyboardMode

  return (
    <MotionConfig reducedMotion="user">
      <TopographicThreadsCanvas reducedMotion={reducedMotion || keyboardMode} />
      <HeroLoader
        reducedMotion={reducedMotion || keyboardMode}
        onRevealStart={handleRevealStart}
        onComplete={handleLoaderComplete}
      />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar revealStarted={effectiveReveal} />

      <main id="main-content" tabIndex={-1}>
        <RainHero
          reducedMotion={reducedMotion}
          keyboardMode={keyboardMode}
          introDone={effectiveReveal}
        />

        {mountSections ? (
          <>
            <ChevronDivider label="01 / ABOUT" />
            <Suspense fallback={<section id="about" style={{ minHeight: '720px' }} aria-hidden="true" />}>
              <About />
            </Suspense>
            <ChevronDivider label="02 / FOCUS" />
            <Suspense fallback={<section id="ai-ml-expertise" style={{ minHeight: '640px' }} aria-hidden="true" />}>
              <AiMlExpertise />
            </Suspense>
            <ChevronDivider label="03 / EXPERIENCE" />
            <Suspense fallback={<section id="experience" style={{ minHeight: '640px' }} aria-hidden="true" />}>
              <Experience />
            </Suspense>
            <ChevronDivider label="04 / GITHUB" />
            <Suspense fallback={<section id="github-activity" style={{ minHeight: '560px' }} aria-hidden="true" />}>
              <GitHubActivity />
            </Suspense>
            <ChevronDivider label="05 / PROJECTS" />
            <Suspense fallback={<section id="projects" style={{ minHeight: '880px' }} aria-hidden="true" />}>
              <Projects />
            </Suspense>
            <ChevronDivider label="06 / SKILLS" />
            <Suspense fallback={<section id="skills" style={{ minHeight: '680px' }} aria-hidden="true" />}>
              <Skills />
            </Suspense>
            <ChevronDivider label="07 / CONTACT" />
            <Suspense fallback={<section id="contact" style={{ minHeight: '520px' }} aria-hidden="true" />}>
              <Contact />
            </Suspense>
          </>
        ) : (
          <div style={{ minHeight: '100vh' }} aria-hidden="true" />
        )}
      </main>

      {mountSections && (
        <>
          <ChevronDivider />
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </>
      )}
      {mountChatbot && (
        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>
      )}
    </MotionConfig>
  )
}

export default App
