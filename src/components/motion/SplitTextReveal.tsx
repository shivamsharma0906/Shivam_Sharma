import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

export interface SplitTextRevealProps {
  text: string
  mode?: 'chars' | 'words'
  trigger?: 'view' | 'immediate'
  delay?: number
  stagger?: number
  className?: string
  accentFromWord?: string
  accentClassName?: string
}

/**
 * React Bits SplitText masked reveal:
 * Observes a single parent container wrapper (never inner shifted spans) so headings
 * reliably animate in once scrolled into view while keeping accessible DOM text intact.
 */
export function SplitTextReveal({
  text,
  mode = 'chars',
  trigger = 'view',
  delay = 0,
  stagger = 0.02,
  className = '',
  accentFromWord,
  accentClassName = '',
}: SplitTextRevealProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLSpanElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.01 })
  const [revealed, setRevealed] = useState(trigger === 'immediate')

  useEffect(() => {
    if (trigger === 'immediate' || inView) {
      queueMicrotask(() => setRevealed(true))
      return undefined
    }
    const el = rootRef.current
    if (!el) return undefined

    const checkRect = () => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight * 0.98 && r.bottom > 0) {
        setRevealed(true)
      }
    }
    const raf = window.requestAnimationFrame(checkRect)
    return () => window.cancelAnimationFrame(raf)
  }, [trigger, inView])

  if (prefersReduced) {
    if (!accentFromWord || !text.includes(accentFromWord)) {
      return <span className={className}>{text}</span>
    }
    const idx = text.indexOf(accentFromWord)
    return (
      <span className={className}>
        {text.slice(0, idx)}
        <span className={accentClassName}>{text.slice(idx)}</span>
      </span>
    )
  }

  const words = text.split(' ')
  const accentStartIdx = accentFromWord ? text.indexOf(accentFromWord) : -1
  const wordEntries = words.reduce<Array<{ word: string; startOffset: number }>>((acc, word) => {
    const prev = acc[acc.length - 1]
    const startOffset = prev ? prev.startOffset + prev.word.length + 1 : 0
    acc.push({ word, startOffset })
    return acc
  }, [])

  const targetState = revealed
    ? { y: '0%', opacity: 1, rotateX: 0 }
    : { y: '105%', opacity: 0, rotateX: 24 }

  return (
    <span ref={rootRef} className={className} style={{ display: 'inline-block' }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {wordEntries.map(({ word, startOffset: wordStartOffset }, wIdx) => {
          const isAccentWord = accentStartIdx >= 0 && wordStartOffset >= accentStartIdx

          if (mode === 'words') {
            return (
              <Fragment key={`${word}-${wIdx}`}>
                <span
                  style={{
                    display: 'inline-block',
                    overflow: 'hidden',
                    verticalAlign: 'bottom',
                    perspective: '600px',
                  }}
                >
                  <motion.span
                    className={isAccentWord ? accentClassName : undefined}
                    style={{ display: 'inline-block', transformOrigin: '50% 100%' }}
                    initial={{ y: '105%', opacity: 0, rotateX: 24 }}
                    animate={targetState}
                    transition={{
                      duration: 0.54,
                      delay: delay + wIdx * Math.max(stagger, 0.045),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
                {wIdx < words.length - 1 ? ' ' : ''}
              </Fragment>
            )
          }

          return (
            <Fragment key={`${word}-${wIdx}`}>
              <span
                className={isAccentWord ? accentClassName : undefined}
                style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
              >
                {word.split('').map((ch, cIdx) => {
                  const globalIdx = wordStartOffset + cIdx
                  return (
                    <span
                      key={`${ch}-${globalIdx}`}
                      style={{
                        display: 'inline-block',
                        overflow: 'hidden',
                        verticalAlign: 'bottom',
                      }}
                    >
                      <motion.span
                        style={{ display: 'inline-block', transformOrigin: '50% 100%' }}
                        initial={{ y: '105%', opacity: 0, rotateX: 24 }}
                        animate={targetState}
                        transition={{
                          duration: 0.5,
                          delay: delay + globalIdx * stagger,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        {ch}
                      </motion.span>
                    </span>
                  )
                })}
              </span>
              {wIdx < words.length - 1 ? ' ' : ''}
            </Fragment>
          )
        })}
      </span>
    </span>
  )
}
