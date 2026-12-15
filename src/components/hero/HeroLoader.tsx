import { useEffect, useRef, useState } from 'react'
import './HeroLoader.css'

const WORD = 'SHIVAM'
const STRIP_COUNT = 10
let playedThisPageLoad = false

export interface HeroLoaderProps {
  reducedMotion: boolean
  onRevealStart: () => void
  onComplete: () => void
}

function preloadCriticalImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = src
  })
}

export function HeroLoader({ reducedMotion, onRevealStart, onComplete }: HeroLoaderProps) {
  const [done, setDone] = useState<boolean>(() => {
    if (reducedMotion || typeof window === 'undefined') return true
    if (playedThisPageLoad) return true
    if (window.location.hash && window.location.hash !== '#hero') return true
    return false
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const revealedRef = useRef(done)
  const completedRef = useRef(done)

  useEffect(() => {
    if (done) {
      playedThisPageLoad = true
      if (!revealedRef.current) {
        revealedRef.current = true
      }
      onRevealStart()
      onComplete()
      return undefined
    }

    let cancelled = false

    const triggerReveal = () => {
      if (cancelled || revealedRef.current) return
      revealedRef.current = true
      playedThisPageLoad = true
      onRevealStart()
    }

    const finish = () => {
      if (cancelled || completedRef.current) return
      completedRef.current = true
      triggerReveal()
      setDone(true)
      onComplete()
    }

    // Emergency 5s maximum fallback: never leave the site stuck on a loading screen
    const emergencyFailsafe = window.setTimeout(finish, 5000)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKeyDown, { once: true })

    // 1. Pixel character-by-character digital flicker reveal (~55ms stagger, steps(4))
    const letters = wordRef.current ? Array.from(wordRef.current.children) : []
    letters.forEach((sp, i) => {
      sp.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { opacity: 0.2, offset: 0.5 },
          { opacity: 1 },
        ],
        {
          duration: 200,
          delay: 35 + i * 55,
          fill: 'forwards',
          easing: 'steps(4, end)',
        }
      )
    })

    // Subtle glitch displacement on first character 'S'
    if (letters[0]) {
      letters[0].animate(
        [
          { transform: 'translate(0, 0)' },
          { transform: 'translate(-6px, -4px)' },
          { transform: 'translate(0, 0)' },
        ],
        {
          duration: 120,
          delay: 280,
          easing: 'steps(2, end)',
        }
      )
    }

    // 2. Crimson 3px bottom bar: 0% -> 80% over 420ms
    barRef.current?.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(0.8)' }],
      {
        duration: 420,
        fill: 'forwards',
        easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)',
      }
    )

    // Wait for critical hero fonts + active portrait WebP + minimum 420ms (never wait on external APIs)
    const minTimerP = new Promise<void>((r) => window.setTimeout(r, 420))
    const fontsReadyP =
      typeof document !== 'undefined' && document.fonts
        ? Promise.race([
            Promise.all([
              document.fonts.load('400 40px "Silk"'),
              document.fonts.load('900 100px "Archivo X"'),
            ]).catch(() => undefined),
            new Promise<void>((r) => window.setTimeout(r, 850)),
          ])
        : Promise.resolve()

    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640
    const srcA = isMobile
      ? '/portraits/shivam-portrait-mobile.webp'
      : '/portraits/shivam-portrait-desktop.webp'
    const srcB = isMobile
      ? '/portraits/shivam-portrait-mobile-alt.webp'
      : '/portraits/shivam-portrait-desktop-alt.webp'

    const portraitsReadyP = Promise.race([
      Promise.all([preloadCriticalImage(srcA), preloadCriticalImage(srcB)]),
      new Promise<void>((r) => window.setTimeout(r, 900)),
    ])

    let finishBarTimer = 0
    let cleanupTimer = 0

    Promise.all([minTimerP, fontsReadyP, portraitsReadyP]).then(() => {
      if (cancelled) return

      // 3. Complete progress bar 80% -> 100% (90ms)
      barRef.current?.animate(
        [{ transform: 'scaleX(0.8)' }, { transform: 'scaleX(1)' }],
        {
          duration: 90,
          fill: 'forwards',
          easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
        }
      )

      finishBarTimer = window.setTimeout(() => {
        if (cancelled) return

        // 4. Horizontal slice-glitch transition + synchronized hero reveal underneath
        wordRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 60,
          fill: 'forwards',
        })
        barRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 80,
          fill: 'forwards',
        })

        const strips = rootRef.current?.querySelectorAll('.rg-loader-strip') ?? []
        strips.forEach((strip, idx) => {
          const dir = idx % 2 === 0 ? '-' : ''
          const delay = Math.random() * 170
          strip.animate(
            [{ transform: 'translateX(0)' }, { transform: `translateX(${dir}104%)` }],
            {
              duration: 260,
              delay,
              fill: 'forwards',
              easing: 'cubic-bezier(0.7, 0, 0.3, 1)',
            }
          )
        })

        // Trigger the Hero & Navigation entrance right as strips start separating
        triggerReveal()

        // Remove overlay DOM once all strips have cleared (170ms max delay + 260ms duration + buffer)
        cleanupTimer = window.setTimeout(finish, 560)
      }, 90)
    })

    return () => {
      cancelled = true
      window.clearTimeout(emergencyFailsafe)
      window.clearTimeout(finishBarTimer)
      window.clearTimeout(cleanupTimer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [done, onRevealStart, onComplete])

  if (done) return null

  return (
    <div ref={rootRef} className="rg-loader" aria-hidden="true">
      {Array.from({ length: STRIP_COUNT }).map((_, i) => (
        <div
          key={i}
          className="rg-loader-strip"
          style={{
            top: `${(i / STRIP_COUNT) * 100}%`,
            height: `${100 / STRIP_COUNT + 0.35}%`,
          }}
        />
      ))}
      <div ref={wordRef} className="rg-loader-word">
        {WORD.split('').map((ch, idx) => (
          <span
            key={`${ch}-${idx}`}
            data-c={ch}
            className={`rg-loader-char${idx === 0 ? ' is-glitch' : ''}`}
          >
            {ch}
          </span>
        ))}
      </div>
      <div ref={barRef} className="rg-loader-bar" />
    </div>
  )
}
