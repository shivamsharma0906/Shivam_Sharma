import type { ReactNode, CSSProperties } from 'react'
import { CornerBrackets } from './Icons'
import './ChamferPanel.css'

export interface ChamferPanelProps {
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'figure'
  variant?: 'glass' | 'dark' | 'outlined'
  chamfer?: 'lg' | 'md'
  hatch?: boolean
  brackets?: boolean
  elevated?: boolean
  className?: string
  innerClassName?: string
  style?: CSSProperties
  children: ReactNode
}

export function ChamferPanel({
  as: Component = 'div',
  variant = 'glass',
  chamfer = 'lg',
  hatch = false,
  brackets = false,
  elevated = false,
  className = '',
  innerClassName = '',
  style,
  children,
}: ChamferPanelProps) {
  return (
    <div className={`rg-panel-wrap${elevated ? ' is-elevated' : ''} ${className}`.trim()} style={style}>
      {brackets && <CornerBrackets />}
      <Component
        className={`rg-panel rg-panel-${variant} ${chamfer === 'md' ? 'rg-panel-sm' : ''} ${hatch ? 'has-hatch' : ''} ${innerClassName}`.trim()}
      >
        {hatch && <span className="rg-panel-hatch" aria-hidden="true" />}
        {children}
      </Component>
    </div>
  )
}
