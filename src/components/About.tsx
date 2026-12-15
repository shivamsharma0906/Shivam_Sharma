import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Download } from 'lucide-react'
import { SectionHeader } from './ui/SectionHeader'
import { ChamferPanel } from './ui/ChamferPanel'
import { ArrowUpRightIcon } from './ui/Icons'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { TiltedGlareCard } from './motion/TiltedGlareCard'
import { Magnet } from './motion/Magnet'
import { CountUpMetric } from './motion/CountUpMetric'
import './About.css'

export default function About() {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.06)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches)
      if (!e.matches) setExpanded(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const smoothScrollTo = (selector: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const target = document.querySelector(selector)
    if (!target) return
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const showShortMobileCopy = isMobile && !expanded

  return (
    <section id="about" ref={ref}>
      <div className="about-container">
        <div className={`rg-reveal${visible ? ' is-visible' : ''}`}>
          <SectionHeader
            index="01"
            label="ABOUT"
            title={
              <SplitTextReveal
                text="About Me."
                mode="chars"
                stagger={0.028}
                accentFromWord="Me."
                accentClassName="rg-sec-title-accent"
              />
            }
          />
        </div>

        <div className="about-grid">
          <div className="about-story">
            <h3 className="about-intro">
              <SplitTextReveal text="Hi, I'm Shivam Sharma." mode="words" stagger={0.06} />
              <motion.span
                className="about-intro-line"
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
            </h3>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                id="about-story-copy"
                key={showShortMobileCopy ? 'mobile-short' : 'full-copy'}
                className="about-paragraphs"
                initial={isMobile ? { opacity: 0, height: 'auto' } : false}
                animate={{ opacity: 1, height: 'auto' }}
                exit={isMobile ? { opacity: 0 } : undefined}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                {showShortMobileCopy ? (
                  <p className="about-para">
                    I&apos;m <span className="about-key">Shivam Sharma</span>, a third-year AI &amp; ML
                    student at <span className="about-key">Techno Main Salt Lake</span>, Kolkata. I
                    develop websites at{' '}
                    <a
                      href="#experience"
                      className="about-inline-link"
                      onClick={smoothScrollTo('#experience')}
                    >
                      Juntoz
                    </a>{' '}
                    and build practical applications like{' '}
                    <a
                      href="#projects"
                      className="about-inline-link"
                      onClick={smoothScrollTo('#projects')}
                    >
                      Upasthiti
                    </a>
                    . I&apos;m passionate about machine learning, computer vision and full-stack
                    development.
                  </p>
                ) : (
                  <>
                    <motion.p
                      className="about-para"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    >
                      Welcome to <span className="about-key">Shivam Builds</span>, the personal
                      portfolio of <span className="about-key">Shivam Sharma</span>, an AI/ML
                      and full-stack developer based in Kolkata, India.
                    </motion.p>

                    <motion.p
                      className="about-para"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.42, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                    >
                      I&apos;m a third-year Computer Science and Engineering student at{' '}
                      <span className="about-key">Techno Main Salt Lake</span>, specializing in
                      Artificial Intelligence and Machine Learning.
                    </motion.p>

                    <motion.p
                      className="about-para"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.46, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    >
                      Alongside my studies, I work with{' '}
                      <a
                        href="#experience"
                        className="about-inline-link"
                        onClick={smoothScrollTo('#experience')}
                      >
                        Juntoz
                      </a>
                      , a Mumbai-based digital marketing agency, where I develop websites for
                      businesses and work directly with clients to understand their
                      requirements.
                    </motion.p>

                    <motion.p
                      className="about-para"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    >
                      My interest in software engineering has also led me to build{' '}
                      <a
                        href="#projects"
                        className="about-inline-link"
                        onClick={smoothScrollTo('#projects')}
                      >
                        Upasthiti
                      </a>
                      , an attendance management application. I&apos;m currently expanding my
                      knowledge of deep learning, computer vision and natural language
                      processing.
                    </motion.p>

                    <motion.p
                      className="about-para"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.54, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      My long-term goal is to become an{' '}
                      <span className="about-key">AI/ML engineer</span> who can take an idea
                      from experimentation to a working product.
                    </motion.p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {isMobile && (
              <button
                type="button"
                className="about-readmore-btn"
                aria-expanded={expanded}
                aria-controls="about-story-copy"
                onClick={() => setExpanded((prev) => !prev)}
              >
                <span>{expanded ? 'Show Less' : 'Read More'}</span>
                {expanded ? (
                  <ChevronUp size={14} aria-hidden="true" />
                ) : (
                  <ChevronDown size={14} aria-hidden="true" />
                )}
              </button>
            )}

            <motion.a
              href="https://aws.amazon.com/about-aws/our-impact/scholars/"
              target="_blank"
              rel="noopener noreferrer"
              className="about-scholar-link"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <ChamferPanel
                variant="dark"
                chamfer="md"
                hatch
                elevated
                innerClassName="about-scholar-inner"
              >
                <div className="about-scholar-logo" aria-hidden="true">
                  <svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <text
                      x="5"
                      y="21"
                      fill="currentColor"
                      fontFamily="Sora, sans-serif"
                      fontWeight="700"
                      fontSize="20"
                      letterSpacing="-0.5"
                    >
                      aws
                    </text>
                    <path
                      d="M9 26.5C19.5 33 41 33 53 25.5"
                      stroke="var(--red)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M49.5 23.2L54.8 24.8L52.6 29.8"
                      stroke="var(--red)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="about-scholar-body">
                  <div className="about-scholar-head">
                    <h4 className="about-scholar-title">
                      AWS AI &amp; ML Scholar 2026
                      <span className="sr-only"> (opens in a new tab)</span>
                    </h4>
                    <ArrowUpRightIcon className="about-scholar-ext" />
                  </div>
                  <p className="about-scholar-desc">
                    Selected among the{' '}
                    <span className="scholar-accent">
                      top <CountUpMetric value={4500} durationMs={900} />
                    </span>{' '}
                    learners globally from a cohort of{' '}
                    <span className="scholar-accent">
                      <CountUpMetric value={100000} durationMs={1100} />
                    </span>{' '}
                    for a fully funded Udacity Nanodegree scholarship.
                  </p>
                </div>
              </ChamferPanel>
            </motion.a>

            <motion.div
              className="about-actions"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <Magnet strength={0.2}>
                <a
                  href="/shivam_resume.pdf"
                  className="btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download Resume PDF"
                >
                  <Download size={14} aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
              </Magnet>
              <Magnet strength={0.2}>
                <a
                  href="#contact"
                  className="btn-secondary"
                  onClick={smoothScrollTo('#contact')}
                  aria-label="Let's Connect — navigate to Contact section"
                >
                  <span>Let&apos;s Connect</span>
                  <ArrowUpRightIcon />
                </a>
              </Magnet>
            </motion.div>
          </div>

          <div
            className={`about-portrait-col rg-reveal${visible ? ' is-visible' : ''}`}
            style={{ '--reveal-delay': '110ms' } as CSSProperties}
          >
            <TiltedGlareCard maxTilt={7} glareOpacity={0.22} className="about-portrait-tilt">
              <ChamferPanel
                as="figure"
                variant="outlined"
                chamfer="lg"
                brackets
                elevated
                className="about-portrait-panel"
                innerClassName="about-portrait-frame"
              >
                <picture className="about-portrait-picture">
                  <source
                    media="(max-width: 640px)"
                    srcSet="/portraits/about-restaurant-mobile.avif"
                    type="image/avif"
                  />
                  <source
                    media="(max-width: 640px)"
                    srcSet="/portraits/about-restaurant-mobile.webp"
                    type="image/webp"
                  />
                  <source srcSet="/portraits/about-restaurant-desktop.avif" type="image/avif" />
                  <source srcSet="/portraits/about-restaurant-desktop.webp" type="image/webp" />
                  <img
                    src="/portraits/about-restaurant-desktop.webp"
                    alt="Portrait of Shivam Sharma seated in a sunlit cafe in Kolkata, India"
                    width={660}
                    height={825}
                    sizes="(max-width: 640px) min(90vw, 360px), 420px"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>

                <span className="about-photo-scrim" aria-hidden="true" />

                <figcaption className="about-photo-meta rg-tilt-depth-2">
                  <span className="about-avail-pill">
                    <span className="about-avail-dot" aria-hidden="true" />
                    <span>Open to Internships</span>
                  </span>
                  <span className="about-loc-caption">Kolkata, India</span>
                </figcaption>
              </ChamferPanel>
            </TiltedGlareCard>
          </div>
        </div>
      </div>
    </section>
  )
}
