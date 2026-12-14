import { Suspense, lazy, useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import AuroraBackground from './components/AuroraBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'

const ThreeCanvas    = lazy(() => import('./components/ThreeCanvas'))
const About          = lazy(() => import('./components/About'))
const Experience     = lazy(() => import('./components/Experience'))
const AiMlExpertise  = lazy(() => import('./components/AiMlExpertise'))
const GitHubActivity = lazy(() => import('./components/GitHubActivity'))
const Projects       = lazy(() => import('./components/Projects'))
const Skills         = lazy(() => import('./components/Skills'))
const Contact        = lazy(() => import('./components/Contact'))
const Chatbot        = lazy(() => import('./components/Chatbot'))
const Footer         = lazy(() => import('./components/Footer'))

function scheduleIdle(cb, timeoutMs) {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(cb, { timeout: timeoutMs })
    return () => window.cancelIdleCallback(id)
  }
  const timer = setTimeout(cb, timeoutMs)
  return () => clearTimeout(timer)
}

function App() {
  const [mountSections, setMountSections] = useState(false)
  const [mountWebGL, setMountWebGL] = useState(false)
  const [mountChatbot, setMountChatbot] = useState(false)

  useEffect(() => {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768
    const revealContent = () => setMountSections(true)
    const revealHeavy = () => {
      setMountWebGL(true)
      setMountChatbot(true)
    }

    // Keep hero interactive & fast while mounting the 3D neural globe as soon as first paint completes
    const cancelSections = scheduleIdle(revealContent, 650)
    const cancelWebGL = scheduleIdle(() => setMountWebGL(true), isNarrow ? 320 : 120)
    const cancelChat = setTimeout(() => setMountChatbot(true), 2400)

    const onFirstInteraction = () => {
      revealContent()
      revealHeavy()
    }
    window.addEventListener('scroll', onFirstInteraction, { once: true, passive: true })
    window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true })

    return () => {
      cancelSections()
      clearTimeout(cancelWebGL)
      clearTimeout(cancelChat)
      window.removeEventListener('scroll', onFirstInteraction)
      window.removeEventListener('pointerdown', onFirstInteraction)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {mountWebGL && (
        <Suspense fallback={null}>
          <ThreeCanvas />
        </Suspense>
      )}
      <AuroraBackground />
      <Navbar />

      <main id="main-content" tabIndex={-1}>
        <Hero />

        {mountSections ? (
          <>
            <Suspense fallback={<section id="about" style={{ minHeight: '720px' }} aria-hidden="true" />}>
              <About />
            </Suspense>
            <Suspense fallback={<section id="experience" style={{ minHeight: '640px' }} aria-hidden="true" />}>
              <Experience />
            </Suspense>
            <Suspense fallback={<section id="ai-ml-expertise" style={{ minHeight: '640px' }} aria-hidden="true" />}>
              <AiMlExpertise />
            </Suspense>
            <Suspense fallback={<section id="github-activity" style={{ minHeight: '560px' }} aria-hidden="true" />}>
              <GitHubActivity />
            </Suspense>
            <Suspense fallback={<section id="projects" style={{ minHeight: '880px' }} aria-hidden="true" />}>
              <Projects />
            </Suspense>
            <Suspense fallback={<section id="skills" style={{ minHeight: '680px' }} aria-hidden="true" />}>
              <Skills />
            </Suspense>
            <Suspense fallback={<section id="contact" style={{ minHeight: '520px' }} aria-hidden="true" />}>
              <Contact />
            </Suspense>
          </>
        ) : (
          <div style={{ minHeight: '100vh' }} aria-hidden="true" />
        )}
      </main>

      {mountSections && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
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
