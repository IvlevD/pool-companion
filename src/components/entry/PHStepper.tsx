import { SegmentedControl } from '../ui/SegmentedControl'

const PH_VALUES = [6.8, 7.0, 7.2, 7.4, 7.6, 7.8, 8.0, 8.2]

interface PHStepperProps {
  value: number
  onChange: (value: number) => void
}

export function PHStepper({ value, onChange }: PHStepperProps) {
  return (
    <div className="py-2">
      <p className="mb-2 text-sm font-medium text-ink-primary">pH</p>
      <SegmentedControl
        value={value.toFixed(1)}
        onChange={(next) => onChange(Number(next))}
        options={PH_VALUES.map((v) => ({ value: v.toFixed(1), label: v.toFixed(1) }))}
      />
    </div>
  )
}
