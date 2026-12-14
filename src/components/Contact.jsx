import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './BrandIcons'
import './Contact.css'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('shivam17sharma2004@gmail.com')
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const nextErrors = {}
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
        setTimeout(() => setStatus(null), 4000)
      } else {
        throw new Error()
      }
    } catch {
      setStatus('error')
      setTimeout(() => setStatus(null), 4000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact">
      <div className="contact-wrap">
        <Motion.div
          className="contact-header"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="ct-eyebrow">Get In Touch</p>
          <h2 className="ct-title">
            Let&apos;s <em className="title-outline">Connect.</em>
          </h2>
        </Motion.div>

        <Motion.div
          className="contact-body"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Left: Direct Details */}
          <div className="contact-info">
            <p className="info-text">
              I&apos;m open to AI/ML and full-stack software engineering internships, collaborative projects, and technical conversations. Feel free to reach out directly.
            </p>

            <div className="email-action-card">
              <div className="email-meta">
                <span className="email-label">Email</span>
                <a
                  href="mailto:shivam17sharma2004@gmail.com"
                  className="email-address"
                  aria-label="Send email to Shivam"
                >
                  shivam17sharma2004@gmail.com
                </a>
              </div>
              <button
                className={`email-copy-btn${copied ? ' copied' : ''}`}
                onClick={handleCopyEmail}
                type="button"
                aria-label="Copy email address"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="info-socials">
              {[
                { href: 'https://github.com/shivamsharma0906', Icon: GitHubIcon, label: 'GitHub' },
                { href: 'https://www.linkedin.com/in/shivam-sharma0906/', Icon: LinkedInIcon, label: 'LinkedIn' },
                { href: 'https://www.instagram.com/shiva__m0906/', Icon: InstagramIcon, label: 'Instagram' },
              ].map((s) => {
                const IconComp = s.Icon
                return (
                  <a key={s.label} href={s.href} className="social-btn" target="_blank" rel="noopener noreferrer">
                    <IconComp size={15} />
                    <span>{s.label}</span>
                    <svg className="social-arrow" width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M1 11L11 1M11 1H4M11 1v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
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
                <span className="meta-val meta-val-green">
                  <span className="meta-dot-green" aria-hidden="true" />
                  Open to Internships &amp; Collaborations
                </span>
              </div>
            </div>
          </div>

          {/* Right: Translucent Glass Form */}
          <div className="contact-form-panel">
            <form className="ct-form" onSubmit={handleSubmit} noValidate>
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-name">Name</label>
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
                {fieldErrors.name && <span id="ct-name-err" className="ct-field-error">{fieldErrors.name}</span>}
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-email">Email</label>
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
                {fieldErrors.email && <span id="ct-email-err" className="ct-field-error">{fieldErrors.email}</span>}
              </div>

              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-message">Message</label>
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
                {fieldErrors.message && <span id="ct-msg-err" className="ct-field-error">{fieldErrors.message}</span>}
              </div>

              {status && (
                <div className={`ct-status ${status}`} role="alert">
                  {status === 'success'
                    ? 'Message sent successfully. Thank you for reaching out.'
                    : 'Please fix the highlighted fields above and try again.'}
                </div>
              )}

              <button type="submit" className="btn-primary ct-submit" disabled={loading}>
                <span>{loading ? 'Sending...' : 'Send Message'}</span>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M1 11L11 1M11 1H4M11 1v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
          </div>
        </Motion.div>
      </div>
    </section>
  )
}
