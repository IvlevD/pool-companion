import type { ReactNode } from 'react'
import clsx from 'clsx'

interface BadgeProps {
  children: ReactNode
  tone?: 'good' | 'warning' | 'serious' | 'critical' | 'neutral'
}

const TONE_CLASSES: Record<NonNullable<BadgeProps['tone']>, string> = {
  good: 'text-status-good border-status-good/40',
  warning: 'text-status-warning border-status-warning/40',
  serious: 'text-status-serious border-status-serious/40',
  critical: 'text-status-critical border-status-critical/40',
  neutral: 'text-ink-muted border-border-hairline',
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone],
      )}
    >
      {children}
    </span>
  )
}
