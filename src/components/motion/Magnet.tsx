import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

export interface MagnetProps {
  children: ReactNode
  strength?: number
  disabled?: boolean
  className?: string
}

/**
 * React Bits Magnet: gently pulls interactive CTAs and controls toward the cursor
 * with spring physics, automatically disabled on coarse pointers and reduced motion.
 */
export function Magnet({
  children,
  strength = 0.26,
  disabled = false,
  className = '',
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.45 })
  const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.45 })

  const isCoarse =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches
  const active = !disabled && !prefersReduced && !isCoarse

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || e.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    rawX.set(Math.max(-14, Math.min(14, dx * strength)))
    rawY.set(Math.max(-10, Math.min(10, dy * strength)))
  }

  const handleLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`rg-magnet ${className}`.trim()}
      style={active ? { x, y, display: 'inline-flex' } : { display: 'inline-flex' }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileTap={active ? { scale: 0.975 } : undefined}
    >
      {children}
    </motion.div>
  )
}
