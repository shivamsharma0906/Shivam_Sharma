import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './Tag.css'

export type TagTone = 'red' | 'dark' | 'muted'

interface TagBaseProps {
  children: ReactNode
  tone?: TagTone
  className?: string
}

type TagSpanProps = TagBaseProps & {
  as?: 'span'
}

type TagButtonProps = TagBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as: 'button'
  }

export type TagProps = TagSpanProps | TagButtonProps

export function Tag(props: TagProps) {
  const { tone = 'red', className = '', children } = props
  const cls = `rg-tag rg-tag-${tone} ${className}`.trim()

  if (props.as === 'button') {
    const { as: _as, tone: _tone, className: _cls, type = 'button', ...rest } = props
    return (
      <button type={type} className={cls} {...rest}>
        {children}
      </button>
    )
  }

  return <span className={cls}>{children}</span>
}
