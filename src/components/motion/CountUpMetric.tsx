import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

export interface CountUpMetricProps {
  value: number
  durationMs?: number
  formatLocale?: boolean
  prefix?: string
  suffix?: string
  className?: string
}

/**
 * React Bits CountUp adaptation for verified portfolio statistics.
 */
export function CountUpMetric({
  value,
  durationMs = 950,
  formatLocale = true,
  prefix = '',
  suffix = '',
  className = '',
}: CountUpMetricProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!inView || prefersReduced || startedRef.current) return undefined
    startedRef.current = true

    let raf = 0
    const start = performance.now()
    const from = Math.max(0, Math.floor(value * 0.18))

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(from + (value - from) * eased))
      if (p < 1) {
        raf = window.requestAnimationFrame(tick)
      } else {
        setDisplay(value)
      }
    }
    raf = window.requestAnimationFrame(tick)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [inView, prefersReduced, value, durationMs])

  const out = prefersReduced ? value : display
  const formatted = formatLocale ? out.toLocaleString('en-US') : String(out)

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
