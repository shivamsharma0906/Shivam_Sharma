import { useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './BrandIcons'
import { ChamferPanel } from './ui/ChamferPanel'
import { Tag } from './ui/Tag'
import { ArrowUpRightIcon } from './ui/Icons'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { DecryptedText } from './motion/DecryptedText'
import { Magnet } from './motion/Magnet'
import './Contact.css'

export default function Contact() {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.08)
  const panelRef = useRef<HTMLDivElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'success' | 'error' | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    email?: string
    message?: string
  }>({})
  const [copied, setCopied] = useState(false)

  const handlePanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !panelRef.current) return
    const rect = panelRef.current.getBoundingClientRect()
    const mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100
    const my = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100
    panelRef.current.style.setProperty('--ct-mx', `${mx.toFixed(1)}%`)
    panelRef.current.style.setProperty('--ct-my', `${my.toFixed(1)}%`)
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('shivam17sharma2004@gmail.com')
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2500)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const nextErrors: { name?: string; email?: string; message?: string } = {}
    if (!name.trim()) nextErrors.name = 'Please enter your name.'
    if (!email.trim()) nextErrors.email = 'Please enter your email address.'
    else if (!emailRegex.test(email.trim())) nextErrors.email = 'Please enter a valid email address.'
    if (!message.trim()) nextErrors.message = 'Please enter a short message.'

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      setStatus('error')
      return
    }
    setFieldErrors({})
    setLoading(true)
    setStatus(null)
    const fd = new FormData()
    fd.append('name', name)
    fd.append('email', email)
    fd.append('message', message)
    try {
      const res = await fetch('https://formspree.io/f/xgvyrjqn', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fd,
      })
      if (res.ok) {
        setName('')
        setEmail('')
        setMessage('')
        setStatus('success')
        window.setTimeout(() => setStatus(null), 4000)
      } else {
        throw new Error('Request failed')
      }
    } catch {
      setStatus('error')
      window.setTimeout(() => setStatus(null), 4000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" ref={ref}>
      <div
        ref={panelRef}
        className="contact-wrap"
        onPointerMove={handlePanelPointerMove}
      >
        <ChamferPanel
          variant="dark"
          chamfer="lg"
          hatch
          elevated
          className={`ct-panel-surface rg-reveal${visible ? ' is-visible' : ''}`}
          style={{ '--reveal-delay': '0ms' } as CSSProperties}
          innerClassName="ct-panel-inner"
        >
          <div className="ct-spotlight" aria-hidden="true" />

          <div className="ct-header">
            <Tag tone="red">
              <DecryptedText text="07 / CONTACT" trigger={visible} delayMs={60} />
            </Tag>
            <h2 className="ct-title">
              <SplitTextReveal
                text="LET'S CONNECT."
                mode="chars"
                stagger={0.025}
                accentFromWord="CONNECT."
                accentClassName="ct-title-accent"
              />
            </h2>
          </div>

          <div className="contact-body">
            <div className="contact-info">
              <motion.p
                className="info-text"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.48 }}
              >
                I&apos;m open to AI/ML and full-stack software engineering internships,
                collaborative projects, and technical conversations. Feel free to reach out
                directly.
              </motion.p>

              <div className="ct-email-cta-row">
                <Magnet strength={0.2}>
                  <a
                    href="mailto:shivam17sharma2004@gmail.com"
                    className="btn-primary ct-email-primary"
                    aria-label="Send email to shivam17sharma2004@gmail.com"
                  >
                    <Mail size={14} aria-hidden="true" />
                    <span>shivam17sharma2004@gmail.com</span>
                  </a>
                </Magnet>
                <Magnet strength={0.2}>
                  <button
                    className={`email-copy-btn${copied ? ' copied' : ''}`}
                    onClick={handleCopyEmail}
                    type="button"
                    aria-label="Copy email address"
                  >
                    {copied ? 'Copied' : 'Copy Email'}
                  </button>
                </Magnet>
              </div>

              <div className="info-socials">
                {[
                  { href: 'https://github.com/shivamsharma0906', Icon: GitHubIcon, label: 'GitHub' },
                  { href: 'https://www.linkedin.com/in/shivam-sharma0906/', Icon: LinkedInIcon, label: 'LinkedIn' },
                  { href: 'https://www.instagram.com/shiva__m0906/', Icon: InstagramIcon, label: 'Instagram' },
                ].map((s) => {
                  const IconComp = s.Icon
                  return (
                    <Magnet key={s.label} strength={0.22}>
                      <a
                        href={s.href}
                        className="social-btn"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <IconComp size={14} />
                        <span>{s.label}</span>
                        <ArrowUpRightIcon />
                      </a>
                    </Magnet>
                  )
                })}
              </div>

              <div className="info-meta-list">
                <div className="meta-row">
                  <span className="meta-label">Location</span>
                  <span className="meta-val">Kolkata, India</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Availability</span>
                  <span className="meta-val meta-val-avail">
                    <span className="meta-dot-red" aria-hidden="true" />
                    Open to Internships &amp; Collaborations
                  </span>
                </div>
              </div>
            </div>

            <form className="ct-form" onSubmit={handleSubmit} noValidate>
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-name">
                  Name
                </label>
                <input
                  id="ct-name"
                  type="text"
                  className={`ct-input${fieldErrors.name ? ' is-invalid' : ''}`}
                  placeholder="Your name"
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'ct-name-err' : undefined}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }))
                  }}
                />
                {fieldErrors.name && (
                  <span id="ct-name-err" className="ct-field-error">
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-email">
                  Email
                </label>
                <input
                  id="ct-email"
                  type="email"
                  className={`ct-input${fieldErrors.email ? ' is-invalid' : ''}`}
                  placeholder="you@example.com"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'ct-email-err' : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }))
                  }}
                />
                {fieldErrors.email && (
                  <span id="ct-email-err" className="ct-field-error">
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-message">
                  Message
                </label>
                <textarea
                  id="ct-message"
                  className={`ct-textarea${fieldErrors.message ? ' is-invalid' : ''}`}
                  placeholder="Tell me about your project, idea, or opportunity..."
                  required
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'ct-msg-err' : undefined}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: '' }))
                  }}
                />
                {fieldErrors.message && (
                  <span id="ct-msg-err" className="ct-field-error">
                    {fieldErrors.message}
                  </span>
                )}
              </div>

              <AnimatePresence mode="wait">
                {status && (
                  <motion.div
                    key={status}
                    className={`ct-status ${status}`}
                    role="alert"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    {status === 'success'
                      ? 'Message sent successfully. Thank you for reaching out.'
                      : 'Please fix the highlighted fields above and try again.'}
                  </motion.div>
                )}
              </AnimatePresence>

              <Magnet strength={0.2}>
                <button type="submit" className="btn-primary ct-submit" disabled={loading}>
                  <span>{loading ? 'Sending...' : 'Send Message'}</span>
                  <ArrowUpRightIcon />
                </button>
              </Magnet>
            </form>
          </div>
        </ChamferPanel>
      </div>
    </section>
  )
}
