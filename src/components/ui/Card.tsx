import type { ReactNode } from 'react'
import clsx from 'clsx'

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        'rounded-lg border border-border-hairline bg-surface p-4 shadow-lg shadow-black/10 backdrop-blur-xl',
        className,
      )}
    >
      {children}
    </div>
  )
}
