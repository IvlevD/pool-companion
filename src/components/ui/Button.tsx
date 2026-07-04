import type { ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={clsx(
        'rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-series-1 text-white hover:brightness-110',
        variant === 'secondary' &&
          'border border-border-hairline bg-transparent text-ink-primary hover:bg-page',
        variant === 'ghost' && 'text-ink-secondary hover:text-ink-primary',
        className,
      )}
      {...props}
    />
  )
}
