import { useRef, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Tag } from './Tag'
import { CrosshairMark } from './Icons'
import { DecryptedText } from '../motion/DecryptedText'
import './SectionHeader.css'

export interface SectionHeaderProps {
  index: string
  label: string
  title: ReactNode
  subtitle?: string
  className?: string
}

export function SectionHeader({
  index,
  label,
  title,
  subtitle,
  className = '',
}: SectionHeaderProps) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.25 })
  const prefersReduced = useReducedMotion()

  return (
    <header ref={ref} className={`rg-sec-header${inView ? ' is-inview' : ''} ${className}`.trim()}>
      <div className="rg-sec-head-main">
        <div className="rg-sec-eyebrow-row">
          <Tag tone="red">
            <DecryptedText
              text={`${index} / ${label}`}
              trigger={inView}
              staticMode={Boolean(prefersReduced)}
              delayMs={40}
            />
          </Tag>
          <CrosshairMark size={18} className="rg-sec-xh" />
        </div>
        <h2 className="rg-sec-title">{title}</h2>
      </div>
      {subtitle && <p className="rg-sec-sub">{subtitle}</p>}
    </header>
  )
}
