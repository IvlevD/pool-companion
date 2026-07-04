import { Button } from './Button'

interface StepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
}

export function Stepper({ value, onChange, min = 0, max = 99, step = 1, label }: StepperProps) {
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="secondary"
        aria-label={label ? `Decrease ${label}` : 'Decrease'}
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={value <= min}
      >
        −
      </Button>
      <span className="w-10 text-center text-lg font-semibold tabular-nums text-ink-primary">
        {value}
      </span>
      <Button
        variant="secondary"
        aria-label={label ? `Increase ${label}` : 'Increase'}
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={value >= max}
      >
        +
      </Button>
    </div>
  )
}
