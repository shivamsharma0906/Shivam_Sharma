import { useRef, type CSSProperties } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './BrandIcons'
import { ChevronDivider } from './ui/ChevronDivider'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { Magnet } from './motion/Magnet'
import './Footer.css'

const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Focus', href: '#ai-ml-expertise' },
  { label: 'Experience', href: '#experience' },
  { label: 'GitHub', href: '#github-activity' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
] as const

const WORD_LEFT = 'SHIVAM'
const WORD_RIGHT = 'SHARMA'

export default function Footer() {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.05)
  const wordBandRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: wordBandRef,
    offset: ['start end', 'end end'],
  })
  const wordShift = useTransform(scrollYProgress, [0, 1], ['-28px', '10px'])

  const scrollTo = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="site-footer" ref={ref}>
      <div style={{ paddingTop: 18 }}>
        <ChevronDivider label="SHIVAM BUILDS // EOF" />
      </div>

      <div className="footer-inner">
        <div className={`footer-top rg-reveal${visible ? ' is-visible' : ''}`}>
          <div className="footer-col">
            <div className="footer-logo-name">
              Shivam Sharma<span className="footer-dot">.</span>
            </div>
            <div className="footer-logo-sub">Shivam Builds · AI/ML &amp; Full-Stack Developer</div>
            <p className="footer-bio">
              Shivam Builds is the portfolio of Shivam Sharma, showcasing practical AI/ML systems and full-stack web software.
            </p>
          </div>

          <div className="footer-col">
            <p className="footer-col-label">Navigation</p>
            <nav className="footer-nav" aria-label="Footer navigation">
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  className="footer-nav-link"
                  onClick={scrollTo(n.href)}
                >
                  {n.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="footer-col">
            <p className="footer-col-label">Connect</p>
            <div className="footer-socials">
              {[
                { href: 'https://github.com/shivamsharma0906', Icon: GitHubIcon, label: 'GitHub' },
                { href: 'https://www.linkedin.com/in/shivam-sharma0906/', Icon: LinkedInIcon, label: 'LinkedIn' },
                { href: 'https://www.instagram.com/shiva__m0906/', Icon: InstagramIcon, label: 'Instagram' },
                { href: 'mailto:shivam17sharma2004@gmail.com', Icon: Mail, label: 'Email' },
              ].map((s) => {
                const IconComp = s.Icon
                return (
                  <Magnet key={s.label} strength={0.2}>
                    <a
                      href={s.href}
                      className="footer-social"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} profile`}
                    >
                      <IconComp size={14} aria-hidden="true" />
                      <span>{s.label}</span>
                    </a>
                  </Magnet>
                )
              })}
            </div>
          </div>
        </div>

        <div
          ref={wordBandRef}
          className={`footer-wordmark-band rg-reveal${visible ? ' is-visible' : ''}`}
          style={{ '--reveal-delay': '110ms' } as CSSProperties}
          aria-hidden="true"
        >
          <motion.span className="footer-giant-wordmark" style={{ x: wordShift }}>
            {WORD_LEFT.split('').map((ch, i) => (
              <span key={`l-${i}`} className="footer-wm-char">
                {ch}
              </span>
            ))}
            <span className="footer-wm-space">&nbsp;</span>
            <span className="footer-wordmark-red">
              {WORD_RIGHT.split('').map((ch, i) => (
                <span key={`r-${i}`} className="footer-wm-char">
                  {ch}
                </span>
              ))}
            </span>
          </motion.span>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">
            &copy; {new Date().getFullYear()} Shivam Builds · Shivam Sharma · Kolkata, India
          </span>
          <Magnet strength={0.24}>
            <button
              type="button"
              className="footer-top-btn"
              onClick={scrollTop}
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <span aria-hidden="true">^</span>
            </button>
          </Magnet>
        </div>
      </div>
    </footer>
  )
}
