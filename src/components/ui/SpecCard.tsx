import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react'
import './SpecCard.css'

export interface SpecCardProps {
  open: boolean
  title: string
  specs: string[]
  onClose?: () => void
  returnFocusRef?: React.RefObject<HTMLElement | null>
  isModal?: boolean
  className?: string
  style?: CSSProperties
  footer?: ReactNode
}

export function SpecCard({
  open,
  title,
  specs,
  onClose,
  returnFocusRef,
  isModal = false,
  className = '',
  style,
  footer,
}: SpecCardProps) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true
      const timer = setTimeout(() => {
        closeRef.current?.focus()
      }, 30)

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && onClose) {
          e.preventDefault()
          onClose()
        }
      }
      window.addEventListener('keydown', onKey)
      return () => {
        clearTimeout(timer)
        window.removeEventListener('keydown', onKey)
      }
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false
      returnFocusRef?.current?.focus()
    }
    return undefined
  }, [open, onClose, returnFocusRef])

  if (!open) return null

  return (
    <div
      className={`rg-spec-wrap ${className}`.trim()}
      style={style}
      role="dialog"
      aria-modal={isModal}
      aria-labelledby={titleId}
    >
      <div className="rg-spec-card">
        <div className="rg-spec-head">
          <h3 id={titleId} className="rg-spec-title">
            {title}
          </h3>
          {onClose && (
            <button
              ref={closeRef}
              type="button"
              className="rg-spec-close"
              onClick={onClose}
              aria-label={`Close ${title} specifications`}
            >
              ×
            </button>
          )}
        </div>
        <ul className="rg-spec-list">
          {specs.map((item) => (
            <li key={item} className="rg-spec-item">
              {item}
            </li>
          ))}
        </ul>
        {footer}
      </div>
    </div>
  )
}
