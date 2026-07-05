import { SegmentedControl } from '../ui/SegmentedControl'

const PH_VALUES = [6.8, 7.0, 7.2, 7.4, 7.6, 7.8, 8.0, 8.2]

// ASSUMPTION: phenol red's yellow-to-magenta transition, computed from its
// published absorption spectrum - not scanned from a physical Taylor color
// chip, so printed-chip ink may read slightly differently.
const PH_COLORS: Record<string, string> = {
  '6.8': '#FDD946',
  '7.0': '#FDBD50',
  '7.2': '#FD9E58',
  '7.4': '#FD855F',
  '7.6': '#FD6569',
  '7.8': '#FD4F79',
  '8.0': '#FD3D86',
  '8.2': '#FD3095',
}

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
        options={PH_VALUES.map((v) => ({
          value: v.toFixed(1),
          label: v.toFixed(1),
          color: PH_COLORS[v.toFixed(1)],
        }))}
      />
    </div>
  )
}
