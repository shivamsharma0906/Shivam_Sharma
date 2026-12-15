import { useState, useRef, useEffect, useCallback } from 'react'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Send,
  Square,
  X,
  Minus,
  RotateCcw,
  Copy,
  Check,
  RefreshCw,
  ArrowUpRight,
  ExternalLink,
  BookOpen,
} from 'lucide-react'
import {
  resolveInstantAction,
  buildFallbackResponse,
  VERIFIED_SOURCES,
} from '../lib/knowledgeRetrieval'
import './Chatbot.css'

const SESSION_KEY = 'shivam_ai_session_v1'
const EASE_OUT = [0.22, 1, 0.36, 1]

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: "Hey! I'm Shivam's AI assistant. Ask me about his projects, technical skills, education, professional experience or internship availability.",
  sources: [],
  followUps: [],
  mode: 'system',
}

const WELCOME_SUGGESTIONS = [
  { label: 'Explore Projects', prompt: 'What are Shivam’s featured projects?' },
  { label: 'AI/ML Experience', prompt: 'What AI and machine learning work and focus areas does Shivam have?' },
  { label: 'Professional Experience', prompt: 'Tell me about Shivam’s work experience at Juntoz.' },
  { label: 'AWS Scholarship', prompt: 'Tell me about the AWS AI & ML Scholar 2026 achievement.' },
  { label: 'Technical Skills', prompt: 'What is Shivam’s technical stack, and what is he currently learning?' },
  { label: 'Download Resume', actionQuery: 'download resume' },
  { label: 'Contact Shivam', actionQuery: 'contact shivam' },
]

function loadSessionMessages() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return [WELCOME_MESSAGE]
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // Ignore restricted sessionStorage environments
  }
  return [WELCOME_MESSAGE]
}

/* Pure React inline markdown renderer (no dangerouslySetInnerHTML) */
function renderInlineTokens(line, keyPrefix) {
  const parts = []
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let lastIndex = 0
  let match
  let idx = 0

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={`${keyPrefix}-b-${idx++}`}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={`${keyPrefix}-c-${idx++}`} className="chat-inline-code">{token.slice(1, -1)}</code>)
    }
    lastIndex = tokenRegex.lastIndex
  }
  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }
  return parts.length > 0 ? parts : line
}

function FormattedMessage({ text }) {
  const blocks = String(text || '').split(/\n{2,}/)
  return (
    <div className="chat-rich-text">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').map((l) => l.trimEnd()).filter(Boolean)
        const isBulletList = lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l.trim()))

        if (isBulletList) {
          return (
            <ul key={`b-${bIdx}`} className="chat-bullet-list">
              {lines.map((line, lIdx) => (
                <li key={`li-${bIdx}-${lIdx}`}>
                  {renderInlineTokens(line.trim().replace(/^[-*•]\s+/, ''), `li-${bIdx}-${lIdx}`)}
                </li>
              ))}
            </ul>
          )
        }

        return (
          <p key={`p-${bIdx}`} className="chat-para">
            {lines.map((line, lIdx) => (
              <span key={`ln-${bIdx}-${lIdx}`}>
                {renderInlineTokens(line, `p-${bIdx}-${lIdx}`)}
                {lIdx < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}

/* Lightweight Animated SVG Neural Orb reflecting AI state */
function NeuralOrb({ state = 'idle', size = 'md' }) {
  return (
    <span className={`neural-orb is-${state} size-${size}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <circle className="orb-ring-outer" cx="16" cy="16" r="13" strokeWidth="1.2" />
        <circle className="orb-ring-inner" cx="16" cy="16" r="8.5" strokeWidth="1.1" strokeDasharray="4 3" />
        <line className="orb-synapse" x1="8" y1="16" x2="24" y2="16" strokeWidth="1" />
        <line className="orb-synapse" x1="16" y1="8" x2="16" y2="24" strokeWidth="1" />
        <circle className="orb-core" cx="16" cy="16" r="3.4" />
        <circle className="orb-node orb-node-1" cx="16" cy="3" r="1.6" />
        <circle className="orb-node orb-node-2" cx="28" cy="16" r="1.6" />
      </svg>
    </span>
  )
}

export default function Chatbot() {
  const shouldReduceMotion = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(loadSessionMessages)
  const [inputVal, setInputVal] = useState('')
  const [inputFocused, setInputFocused] = useState(false)
  const [status, setStatus] = useState('idle') // idle | generating | responding | error
  const [fallbackActive, setFallbackActive] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [otherModalOpen, setOtherModalOpen] = useState(false)
  const [vvHeight, setVvHeight] = useState(null)

  const toggleBtnRef = useRef(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)
  const sendingRef = useRef(false)
  const liveApiUnavailableRef = useRef(false)

  const restoreToggleFocus = useCallback(() => {
    requestAnimationFrame(() => {
      toggleBtnRef.current?.focus()
    })
  }, [])

  // Persist short conversation inside sessionStorage only (never long-term storage)
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-14)))
    } catch {
      // Ignore restricted sessionStorage errors
    }
  }, [messages])

  // Auto-scroll smoothly when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      })
    }
  }, [messages, isOpen, shouldReduceMotion])

  // Prevent background page scroll interference when mobile bottom sheet is open
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined
    const isSmallScreen = window.innerWidth <= 640
    if (!isSmallScreen) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  // Hide floating pill cleanly when a fullscreen modal (e.g. Case Study / Lightbox) is open
  useEffect(() => {
    const checkModals = () => {
      const foreignModal = Array.from(document.querySelectorAll('[aria-modal="true"]')).some(
        (el) => el.id !== 'ai-chat-panel'
      )
      setOtherModalOpen(foreignModal)
    }
    checkModals()
    const obs = new MutationObserver(checkModals)
    obs.observe(document.body, { childList: true, subtree: true })
    return () => obs.disconnect()
  }, [])

  // Adapt mobile bottom-sheet height gracefully when virtual keyboard opens
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || !window.visualViewport) return undefined
    const vv = window.visualViewport
    const syncViewportHeight = () => {
      if (window.innerWidth <= 640) {
        setVvHeight(Math.round(vv.height))
      } else {
        setVvHeight(null)
      }
    }
    syncViewportHeight()
    vv.addEventListener('resize', syncViewportHeight)
    return () => {
      vv.removeEventListener('resize', syncViewportHeight)
      setVvHeight(null)
    }
  }, [isOpen])

  // Keyboard Escape handler
  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setIsOpen(false)
        restoreToggleFocus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, restoreToggleFocus])

  const openChat = () => {
    setIsOpen(true)
    setTimeout(() => inputRef.current?.focus(), 220)
  }

  const minimizeChat = () => {
    setIsOpen(false)
    restoreToggleFocus()
  }

  const closeChat = () => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    sendingRef.current = false
    setStatus('idle')
    setIsOpen(false)
    restoreToggleFocus()
  }

  const handleStopGeneration = () => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    sendingRef.current = false
    setStatus('idle')
  }

  const handleNewConversation = () => {
    handleStopGeneration()
    setMessages([WELCOME_MESSAGE])
    setFallbackActive(false)
    liveApiUnavailableRef.current = false
    setStatus('idle')
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // ignore
    }
  }

  const handleCopy = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.text)
      setCopiedId(msg.id)
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000)
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  const handleNavigateSource = useCallback(
    (source) => {
      if (!source) return

      if (source.kind === 'external' && source.href) {
        if (source.href.startsWith('/')) {
          window.open(source.href, '_blank', 'noopener,noreferrer')
        } else {
          window.open(source.href, '_blank', 'noopener,noreferrer')
        }
        return
      }

      // Internal section / project / case study navigation: minimize gracefully & keep history
      setIsOpen(false)
      setTimeout(() => {
        if (source.kind === 'project' && source.projectName) {
          const cards = Array.from(document.querySelectorAll('#projects article'))
          const match = cards.find(
            (card) => card.querySelector('h3')?.textContent?.trim().toLowerCase() === source.projectName.toLowerCase()
          )
          if (match) {
            const top = Math.max(0, match.getBoundingClientRect().top + window.scrollY - 82)
            window.scrollTo({ top, behavior: shouldReduceMotion ? 'auto' : 'smooth' })
            return
          }
        }

        const anchor = document.querySelector(source.href || '#projects')
        if (anchor) {
          const top = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 76)
          window.scrollTo({ top, behavior: shouldReduceMotion ? 'auto' : 'smooth' })

          if (source.kind === 'case_study') {
            setTimeout(() => {
              const btn = Array.from(document.querySelectorAll('#projects button')).find((b) =>
                b.textContent?.toLowerCase().includes('case study')
              )
              btn?.focus()
            }, 520)
          }
        }
      }, 140)
    },
    [shouldReduceMotion]
  )

  const submitQuery = async (overrideText, options = {}) => {
    const cleanText = String(overrideText ?? inputVal).trim()
    if (!cleanText || sendingRef.current) return

    if (options.forceLiveRetry) {
      liveApiUnavailableRef.current = false
      setFallbackActive(false)
    }

    if (options.isActionOnly && options.source) {
      handleNavigateSource(options.source)
      return
    }

    // Check clear command cleanly
    if (/^(clear(\s+chat|\s+conversation|\s+history)?|new\s+conversation)$/i.test(cleanText)) {
      setInputVal('')
      handleNewConversation()
      return
    }

    const userMsgId = `u-${Date.now()}`
    const botMsgId = `a-${Date.now() + 1}`
    const recentHistory = messages
      .filter((m) => m.id !== 'welcome' && m.text)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }))

    setInputVal('')

    // Fast deterministic local path for greetings, links, and common commands (zero API cost)
    const instant = resolveInstantAction(cleanText, recentHistory)
    if (instant) {
      const resolvedSources = (instant.sourceIds || [])
        .map((id) => VERIFIED_SOURCES[id])
        .filter(Boolean)
      const sources =
        resolvedSources.length > 0
          ? resolvedSources
          : instant.directAction
            ? [instant.directAction]
            : []
      const botMsg = {
        id: botMsgId,
        role: 'assistant',
        text: instant.text,
        sources,
        followUps: instant.followUps || [],
        mode: instant.mode || 'local-action',
      }
      setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: cleanText }, botMsg])
      if (instant.directAction && instant.directAction.kind === 'internal') {
        handleNavigateSource(instant.directAction)
      }
      return
    }

    sendingRef.current = true
    setStatus('generating')
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: cleanText },
      { id: botMsgId, role: 'assistant', text: '', sources: [], followUps: [], streaming: true },
    ])

    // If backend live LLM is known unavailable in this runtime (static preview / no API key),
    // answer cleanly from the grounded portfolio engine without causing 404/503 console errors.
    if (liveApiUnavailableRef.current) {
      const fallback = buildFallbackResponse(cleanText, recentHistory)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId
            ? {
                ...m,
                text: fallback.text,
                sources: fallback.sources,
                followUps: fallback.followUpSuggestions,
                streaming: false,
                mode: 'knowledge',
              }
            : m
        )
      )
      setStatus('idle')
      sendingRef.current = false
      return
    }

    setFallbackActive(false)

    const controller = new AbortController()
    abortRef.current = controller
    const reqTimeout = setTimeout(() => controller.abort(), 19_000)

    const parseSseBlock = (evt) => {
      const dataLines = evt
        .split(/\r?\n/)
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trim())
      if (dataLines.length === 0) return null
      try {
        return JSON.parse(dataLines.join('\n'))
      } catch {
        return null
      }
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText, history: recentHistory }),
        signal: controller.signal,
      })

      if (!response.ok || !response.body) {
        let reason = `api_status_${response.status}`
        try {
          const errJson = await response.json()
          if (errJson?.error) reason = errJson.error
        } catch {
          // Non-JSON error body
        }
        const err = new Error(reason)
        err.httpStatus = response.status
        err.isUnconfigured =
          response.status === 404 ||
          response.status === 501 ||
          (response.status === 503 && reason === 'missing_api_key')
        throw err
      }

      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('text/event-stream')) {
        const err = new Error('non_streaming_response')
        err.isUnconfigured = true
        throw err
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assembledText = ''
      let streamSources = []
      let streamFollowUps = []

      const handlePayload = (payload) => {
        if (!payload) return
        if (payload.type === 'meta') {
          streamSources = Array.isArray(payload.sources) ? payload.sources : []
          streamFollowUps = Array.isArray(payload.followUpSuggestions) ? payload.followUpSuggestions : []
        } else if (payload.type === 'delta' && payload.text) {
          setStatus('responding')
          assembledText += payload.text
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? { ...m, text: assembledText, sources: streamSources, followUps: streamFollowUps }
                : m
            )
          )
        } else if (payload.type === 'error') {
          const err = new Error(payload.reason || 'stream_error')
          err.isUnconfigured = payload.reason === 'missing_api_key'
          throw err
        }
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split(/\r?\n\r?\n/)
        buffer = events.pop() || ''

        for (const evt of events) {
          handlePayload(parseSseBlock(evt))
        }
      }

      buffer += decoder.decode()
      if (buffer.trim()) {
        for (const evt of buffer.split(/\r?\n\r?\n/)) {
          handlePayload(parseSseBlock(evt))
        }
      }

      if (!assembledText.trim()) {
        throw new Error('empty_response')
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId
            ? {
                ...m,
                text: assembledText,
                sources: streamSources,
                followUps: streamFollowUps,
                streaming: false,
                mode: 'ai',
              }
            : m
        )
      )
      setStatus('idle')
    } catch (err) {
      const wasUserAbort =
        controller.signal.aborted &&
        !err?.httpStatus &&
        !String(err?.message || '').startsWith('api_status_')

      // Keep partial streamed response cleanly if visitor hit Stop manually
      if (wasUserAbort) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? {
                  ...m,
                  text: m.text.trim() || 'Generation stopped.',
                  streaming: false,
                }
              : m
          )
        )
        setStatus('idle')
      } else {
        const fallback = buildFallbackResponse(cleanText, recentHistory)
        if (err?.isUnconfigured) {
          // Local/static environment without live LLM key: use Portfolio Knowledge cleanly without red error state
          liveApiUnavailableRef.current = true
          setFallbackActive(false)
          setStatus('idle')
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    text: fallback.text,
                    sources: fallback.sources,
                    followUps: fallback.followUpSuggestions,
                    streaming: false,
                    mode: 'knowledge',
                  }
                : m
            )
          )
        } else {
          // Transient API error/timeout: label as fallback with Retry while returning orb to idle
          setFallbackActive(true)
          setStatus('idle')
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    text: fallback.text,
                    sources: fallback.sources,
                    followUps: fallback.followUpSuggestions,
                    streaming: false,
                    mode: 'fallback',
                    retryQuery: cleanText,
                  }
                : m
            )
          )
        }
      }
    } finally {
      clearTimeout(reqTimeout)
      abortRef.current = null
      sendingRef.current = false
    }
  }

  const orbState =
    status !== 'idle' ? status : inputFocused ? 'listening' : 'idle'
  const showWelcomeChips = messages.length <= 1
  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id

  return (
    <>
      {/* ── Closed State Pill ── */}
      <AnimatePresence>
        {!isOpen && !otherModalOpen && (
          <Motion.button
            ref={toggleBtnRef}
            id="ai-chat-toggle"
            type="button"
            className="chat-toggle-btn"
            aria-label="Ask Shivam AI portfolio assistant"
            onClick={openChat}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            <NeuralOrb state={orbState} size="sm" />
            <span className="chat-toggle-text">Ask Shivam AI</span>
          </Motion.button>
        )}
      </AnimatePresence>

      {/* ── Open Dialog / Bottom Sheet ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            <Motion.div
              className="chat-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={minimizeChat}
              aria-hidden="true"
            />
            <Motion.section
              id="ai-chat-panel"
              className="chat-panel"
              style={vvHeight ? { height: `${Math.min(vvHeight - 8, 680)}px`, maxHeight: `${vvHeight}px` } : undefined}
              role="dialog"
            aria-modal="true"
            aria-label="Shivam AI Personal Portfolio Assistant"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            {/* Header */}
            <header className="chat-head">
              <NeuralOrb state={orbState} size="md" />
              <div className="chat-head-meta">
                <h2 className="chat-head-title">Shivam AI</h2>
                <p className="chat-head-sub">Personal Portfolio Assistant</p>
              </div>
              <div className="chat-head-actions">
                <button
                  type="button"
                  className="chat-icon-btn"
                  onClick={handleNewConversation}
                  aria-label="Start new conversation"
                  title="New conversation"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="chat-icon-btn"
                  onClick={minimizeChat}
                  aria-label="Minimize assistant"
                  title="Minimize"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="chat-icon-btn"
                  onClick={closeChat}
                  aria-label="Close assistant"
                  title="Close"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Explicit Offline / Fallback Banner */}
            {fallbackActive && (
              <div className="chat-status-banner" role="status">
                <span>
                  AI responses are temporarily unavailable. I can still help you explore Shivam&apos;s portfolio.
                </span>
              </div>
            )}

            {/* Message Feed */}
            <div className="chat-messages" aria-live="polite">
              {messages.map((msg) => {
                const isBot = msg.role === 'assistant'
                const isLatestBot = isBot && msg.id === lastAssistantId && msg.id !== 'welcome'

                return (
                  <Motion.div
                    key={msg.id}
                    className={`chat-turn ${isBot ? 'is-assistant' : 'is-user'}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                  >
                    <div className={`chat-bubble ${isBot ? 'is-assistant' : 'is-user'}`}>
                      {msg.streaming && !msg.text ? (
                        <div className="chat-typing" aria-label="Generating answer">
                          <span /><span /><span />
                        </div>
                      ) : (
                        <FormattedMessage text={msg.text} />
                      )}

                      {msg.streaming && msg.text && (
                        <span className="chat-stream-cursor" aria-hidden="true" />
                      )}

                      {/* Verified Source References */}
                      {isBot && !msg.streaming && msg.sources?.length > 0 && (
                        <div className="chat-sources">
                          {msg.sources.map((src) => (
                            <button
                              key={`${msg.id}-${src.id}`}
                              type="button"
                              className="chat-source-pill"
                              onClick={() => handleNavigateSource(src)}
                            >
                              {src.kind === 'case_study' ? (
                                <BookOpen size={11} aria-hidden="true" />
                              ) : src.kind === 'external' ? (
                                <ExternalLink size={11} aria-hidden="true" />
                              ) : (
                                <ArrowUpRight size={11} aria-hidden="true" />
                              )}
                              <span>{src.label}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Assistant Tools: Mode Label + Copy + Retry */}
                      {isBot && !msg.streaming && msg.id !== 'welcome' && msg.text && (
                        <div className="chat-msg-tools">
                          {msg.mode === 'fallback' && (
                            <span className="chat-mode-tag">Offline Knowledge</span>
                          )}
                          {msg.mode === 'knowledge' && (
                            <span className="chat-mode-tag is-subtle">Verified Portfolio Base</span>
                          )}
                          <div className="chat-msg-tool-btns">
                            {msg.retryQuery && (
                              <button
                                type="button"
                                className="chat-mini-btn"
                                onClick={() => submitQuery(msg.retryQuery, { forceLiveRetry: true })}
                                aria-label="Retry AI response"
                              >
                                <RefreshCw size={11} aria-hidden="true" />
                                <span>Retry</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="chat-mini-btn"
                              onClick={() => handleCopy(msg)}
                              aria-label="Copy response"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check size={11} aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={11} aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Contextual Follow-Up Actions under Latest Assistant Reply */}
                    {isLatestBot && !msg.streaming && msg.followUps?.length > 0 && (
                      <div className="chat-followups" aria-label="Suggested follow-up actions">
                        {msg.followUps.slice(0, 4).map((fu) => (
                          <button
                            key={fu.label}
                            type="button"
                            className="chat-chip is-followup"
                            onClick={() => {
                              if (fu.kind === 'source' && fu.source) {
                                handleNavigateSource(fu.source)
                              } else if (fu.prompt) {
                                submitQuery(fu.prompt)
                              }
                            }}
                          >
                            <span>{fu.label}</span>
                            {fu.kind === 'source' && <ArrowUpRight size={11} aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </Motion.div>
                )
              })}
              {/* Welcome Suggestions placed inside message flow so mobile input area stays spacious */}
              {showWelcomeChips && (
                <div className="chat-chips is-inline" aria-label="Quick topics">
                  {WELCOME_SUGGESTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      className="chat-chip"
                      onClick={() => submitQuery(item.actionQuery || item.prompt)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Single-line Form Input + Send / Stop (Enter always submits on desktop & mobile) */}
            <form
              className="chat-input-area"
              onSubmit={(e) => {
                e.preventDefault()
                if (status === 'generating' || status === 'responding') return
                submitQuery()
              }}
            >
              <input
                ref={inputRef}
                id="ai-chat-input"
                type="text"
                enterKeyHint="send"
                autoComplete="off"
                data-gramm="false"
                data-gramm_editor="false"
                data-enable-grammarly="false"
                className="chat-textarea"
                placeholder="Ask me anything about Shivam..."
                aria-label="Ask Shivam AI a question"
                maxLength={500}
                value={inputVal}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onChange={(e) => setInputVal(e.target.value.replace(/[\r\n]+/g, ' '))}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.code === 'Enter' || e.keyCode === 13) && !e.shiftKey) {
                    e.preventDefault()
                    if (status !== 'generating' && status !== 'responding') {
                      submitQuery()
                    }
                  }
                }}
              />

              {status === 'generating' || status === 'responding' ? (
                <button
                  type="button"
                  className="chat-action-btn is-stop"
                  onClick={handleStopGeneration}
                  aria-label="Stop generating response"
                  title="Stop generating"
                >
                  <Square size={14} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="chat-action-btn"
                  disabled={!inputVal.trim()}
                  aria-label="Send message"
                  title="Send"
                >
                  <Send size={15} aria-hidden="true" />
                </button>
              )}
            </form>

            <footer className="chat-footer">
              <span>AI-generated responses may contain mistakes.</span>
            </footer>
          </Motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
