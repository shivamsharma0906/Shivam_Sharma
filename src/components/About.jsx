import { useRef, useState } from 'react'
import {
  motion as Motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion'
import { Download, ArrowUpRight, ExternalLink } from 'lucide-react'
import './About.css'

const EASE_OUT = [0.22, 1, 0.36, 1]

export default function About() {
  const sectionRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  /* Mobile / scroll-linked subtle parallax on the portrait */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const rawScrollY = useTransform(scrollYProgress, [0, 1], [14, -14])
  const scrollParallaxY = shouldReduceMotion ? 0 : rawScrollY

  /* Desktop pointer-driven 3D perspective springs (max +-3.5deg) */
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-3.5, 3.5]), {
    stiffness: 180,
    damping: 22,
    mass: 0.6,
  })
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]), {
    stiffness: 180,
    damping: 22,
    mass: 0.6,
  })
  const layerShiftX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 160,
    damping: 24,
  })
  const layerShiftY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-6, 6]), {
    stiffness: 160,
    damping: 24,
  })
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 35, active: false })

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    pointerX.set(nx)
    pointerY.set(ny)
    setSheenPos({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
      active: true,
    })
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    setSheenPos((prev) => ({ ...prev, active: false }))
  }

  const smoothScrollTo = (selector) => (e) => {
    e.preventDefault()
    const target = document.querySelector(selector)
    if (!target) return
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76)
    window.scrollTo({
      top,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="about" ref={sectionRef}>
      <div className="about-container">
        <div className="about-grid">
          {/* 1. Heading & Personal Introduction (spans top-left on desktop, first on mobile) */}
          <Motion.div
            className="about-head"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <h2 className="about-headline">
              About <span className="about-headline-accent">Me.</span>
            </h2>
            <Motion.h3
              className="about-intro"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
            >
              Hi, I&apos;m Shivam Sharma.
            </Motion.h3>
          </Motion.div>

          {/* 2. Right Column Desktop (~42%) / Step 3 on Mobile: Layered 3D Portrait */}
          <Motion.div
            className="about-portrait-col"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
          >
            <div
              className="about-portrait-stage"
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                '--sheen-x': `${sheenPos.x}%`,
                '--sheen-y': `${sheenPos.y}%`,
              }}
            >
              {/* Layer 1: Soft Cyan Atmospheric Glow */}
              <Motion.div
                className="about-photo-layer-glow"
                style={shouldReduceMotion ? undefined : { x: layerShiftX, y: layerShiftY }}
                aria-hidden="true"
              />

              {/* Tilted 3D Card Plane */}
              <Motion.figure
                className={`about-photo-card${sheenPos.active ? ' is-hovered' : ''}`}
                style={
                  shouldReduceMotion
                    ? undefined
                    : {
                        rotateX,
                        rotateY,
                        y: scrollParallaxY,
                        transformStyle: 'preserve-3d',
                      }
                }
              >
                {/* Layer 2: Authentic Tight-Cropped Portrait Photo */}
                <div className="about-photo-media">
                  <picture>
                    <source
                      media="(max-width: 640px)"
                      srcSet="/portraits/shivam-portrait-mobile.avif"
                      type="image/avif"
                    />
                    <source
                      media="(max-width: 640px)"
                      srcSet="/portraits/shivam-portrait-mobile.webp"
                      type="image/webp"
                    />
                    <source
                      srcSet="/portraits/shivam-portrait-desktop.avif"
                      type="image/avif"
                    />
                    <source
                      srcSet="/portraits/shivam-portrait-desktop.webp"
                      type="image/webp"
                    />
                    <img
                      src="/portraits/shivam-portrait-desktop.webp"
                      alt="Portrait of Shivam Sharma, AI/ML and full-stack developer based in Kolkata, India"
                      width="660"
                      height="825"
                      sizes="(max-width: 640px) min(90vw, 380px), (max-width: 1024px) 420px, 460px"
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-photo-vignette" aria-hidden="true" />
                  <div className="about-photo-sheen" aria-hidden="true" />
                </div>

                {/* Layer 3: Elevated Foreground Corners & Integrated Status Caption */}
                <div className="about-photo-foreground">
                  <span className="img-corner img-corner-tl" aria-hidden="true" />
                  <span className="img-corner img-corner-tr" aria-hidden="true" />
                  <span className="img-corner img-corner-bl" aria-hidden="true" />
                  <span className="img-corner img-corner-br" aria-hidden="true" />

                  <figcaption className="about-photo-meta">
                    <span className="about-avail-pill">
                      <span className="about-avail-dot" aria-hidden="true" />
                      <span>Open to Internships</span>
                    </span>
                    <span className="about-loc-caption">Kolkata, India</span>
                  </figcaption>
                </div>
              </Motion.figure>
            </div>
          </Motion.div>

          {/* 3. Left Column Story (~58%): Biography + AWS Scholarship + Actions */}
          <div className="about-story">
            <div className="about-paragraphs">
              <Motion.p
                className="about-para"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
              >
                Welcome to <span className="about-key">Shivam Builds</span>, the personal
                portfolio of <span className="about-key">Shivam Sharma</span>, an AI/ML
                and full-stack developer based in Kolkata, India.
              </Motion.p>

              <Motion.p
                className="about-para"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT }}
              >
                I&apos;m a third-year Computer Science and Engineering student at{' '}
                <span className="about-key">Techno Main Salt Lake</span>, specializing in
                Artificial Intelligence and Machine Learning.
              </Motion.p>

              <Motion.p
                className="about-para"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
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
              </Motion.p>

              <Motion.p
                className="about-para"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT }}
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
              </Motion.p>

              <Motion.p
                className="about-para"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.3, ease: EASE_OUT }}
              >
                My long-term goal is to become an{' '}
                <span className="about-key">AI/ML engineer</span> who can take an idea
                from experimentation to a working product.
              </Motion.p>
            </div>

            {/* Verified AWS AI & ML Scholars 2026 Highlight */}
            <Motion.a
              href="https://aws.amazon.com/about-aws/our-impact/scholars/"
              target="_blank"
              rel="noopener noreferrer"
              className="about-scholar-card"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: 0.34, ease: EASE_OUT }}
            >
              <div className="about-scholar-logo" aria-hidden="true">
                <svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <text
                    x="5"
                    y="21"
                    fill="currentColor"
                    fontFamily="'Inter', sans-serif"
                    fontWeight="700"
                    fontSize="20"
                    letterSpacing="-0.5"
                  >
                    aws
                  </text>
                  <path
                    d="M9 26.5C19.5 33 41 33 53 25.5"
                    stroke="#FF9900"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M49.5 23.2L54.8 24.8L52.6 29.8"
                    stroke="#FF9900"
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
                  <ExternalLink size={15} className="about-scholar-ext" aria-hidden="true" />
                </div>
                <p className="about-scholar-desc">
                  Selected among the <span className="scholar-accent">top 4,500</span>{' '}
                  learners globally from a cohort of{' '}
                  <span className="scholar-accent">100,000</span> for a fully funded
                  Udacity Nanodegree scholarship.
                </p>
              </div>
            </Motion.a>

            {/* Primary Actions */}
            <Motion.div
              className="about-actions"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.38, ease: EASE_OUT }}
            >
              <a
                href="/shivam_resume.pdf"
                className="btn-primary about-cta"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download Resume PDF"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download Resume</span>
              </a>
              <a
                href="#contact"
                className="btn-secondary about-cta"
                onClick={smoothScrollTo('#contact')}
                aria-label="Let's Connect — navigate to Contact section"
              >
                <span>Let&apos;s Connect</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </Motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
