import { useEffect, useRef, useState } from 'react'

export function useRevealOnScroll<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.04
) {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return undefined

    if (typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setVisible(true))
      return () => window.cancelAnimationFrame(id)
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight)) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -32px 0px' }
    )
    obs.observe(el)

    // Safety check in case element is already above or straddling the fold on mount
    const checkFold = () => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        setVisible(true)
        obs.disconnect()
      }
    }
    const rafId = window.requestAnimationFrame(checkFold)

    return () => {
      window.cancelAnimationFrame(rafId)
      obs.disconnect()
    }
  }, [threshold, visible])

  return { ref, visible }
}
