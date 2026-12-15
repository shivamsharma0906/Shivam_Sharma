import { useRef, type CSSProperties, type ReactNode } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import './TiltedGlareCard.css'

export interface TiltedGlareCardProps {
  children: ReactNode
  maxTilt?: number
  glareOpacity?: number
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * React Bits TiltedCard + GlareHover synthesis:
 * Real 3D spring perspective rotation + cursor-tracked specular sheen
 * preserving inner preserve-3d depth without touching clip-path focus rings.
 */
export function TiltedGlareCard({
  children,
  maxTilt = 7,
  glareOpacity = 0.2,
  disabled = false,
  className = '',
  style,
}: TiltedGlareCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()

  const rawRotX = useMotionValue(0)
  const rawRotY = useMotionValue(0)
  const rawGlareX = useMotionValue(50)
  const rawGlareY = useMotionValue(50)
  const rawGlareAlpha = useMotionValue(0)

  const rotateX = useSpring(rawRotX, { stiffness: 220, damping: 24, mass: 0.6 })
  const rotateY = useSpring(rawRotY, { stiffness: 220, damping: 24, mass: 0.6 })
  const glareX = useSpring(rawGlareX, { stiffness: 240, damping: 28 })
  const glareY = useSpring(rawGlareY, { stiffness: 240, damping: 28 })
  const glareAlpha = useSpring(rawGlareAlpha, { stiffness: 200, damping: 26 })

  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, ${glareAlpha}), rgba(224, 49, 63, calc(${glareAlpha} * 0.24)) 42%, transparent 72%)`

  const isCoarse =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches
  const active = !disabled && !prefersReduced && !isCoarse

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || e.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)))
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)))
    rawRotX.set((0.5 - py) * maxTilt * 2)
    rawRotY.set((px - 0.5) * maxTilt * 2)
    rawGlareX.set(px * 100)
    rawGlareY.set(py * 100)
    rawGlareAlpha.set(glareOpacity)
  }

  const handleLeave = () => {
    rawRotX.set(0)
    rawRotY.set(0)
    rawGlareAlpha.set(0)
  }

  return (
    <div
      ref={ref}
      className={`rg-tilt-perspective ${className}`.trim()}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <motion.div
        className="rg-tilt-stage"
        style={active ? { rotateX, rotateY } : undefined}
      >
        {children}
        {active && (
          <motion.span
            className="rg-tilt-glare"
            style={{ background: glareBg }}
            aria-hidden="true"
          />
        )}
      </motion.div>
    </div>
  )
}
