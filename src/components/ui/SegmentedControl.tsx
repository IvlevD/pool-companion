import * as ToggleGroup from '@radix-ui/react-toggle-group'
import clsx from 'clsx'

interface SegmentedControlProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string; color?: string }[]
}

export function SegmentedControl({ value, onChange, options }: SegmentedControlProps) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => next && onChange(next)}
      className="inline-flex flex-wrap gap-1 rounded-md border border-border-hairline p-1"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          style={option.color ? { backgroundColor: option.color } : undefined}
          className={clsx(
            'rounded px-2.5 py-1.5 text-sm font-medium tabular-nums transition-colors',
            option.color
              ? 'text-black'
              : value === option.value
                ? 'bg-series-1 text-white'
                : 'text-ink-secondary hover:bg-page',
            option.color && value === option.value && 'ring-2 ring-inset ring-ink-primary',
          )}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
