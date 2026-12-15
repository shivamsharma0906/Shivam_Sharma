import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#'

export interface DecryptedTextProps {
  text: string
  trigger?: boolean | string | number
  staticMode?: boolean
  delayMs?: number
  speedMs?: number
  className?: string
}

/**
 * React Bits DecryptedText adaptation: cycles technical glyphs before settling cleanly
 * while keeping full accessible text available via sr-only span.
 */
export function DecryptedText({
  text,
  trigger = true,
  staticMode = false,
  delayMs = 0,
  speedMs = 28,
  className = '',
}: DecryptedTextProps) {
  const [rendered, setRendered] = useState(text)

  useEffect(() => {
    if (staticMode || !trigger) return undefined

    let raf = 0
    const duration = Math.min(340, Math.max(160, text.length * 14))

    const timer = window.setTimeout(() => {
      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration)
        const settled = Math.floor(progress * text.length)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          const ch = text[i]!
          if (i < settled || ch === ' ' || ch === '·' || ch === '/' || ch === '-') {
            out += ch
          } else {
            out += GLYPHS[(i * 7 + Math.floor(now / speedMs)) % GLYPHS.length]!
          }
        }
        setRendered(out)
        if (progress < 1) {
          raf = window.requestAnimationFrame(step)
        } else {
          setRendered(text)
        }
      }
      raf = window.requestAnimationFrame(step)
    }, delayMs)

    return () => {
      window.clearTimeout(timer)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [text, trigger, staticMode, delayMs, speedMs])

  return (
    <span className={className}>
      <span aria-hidden="true">{staticMode ? text : rendered}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
