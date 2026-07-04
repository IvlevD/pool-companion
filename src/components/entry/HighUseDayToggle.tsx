import { Toggle } from '../ui/Toggle'

interface HighUseDayToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

export function HighUseDayToggle({ checked, onChange }: HighUseDayToggleProps) {
  return (
    <div className="py-2">
      <Toggle
        id="high-use-day"
        checked={checked}
        onChange={onChange}
        label="High use day expected"
      />
      <p className="mt-1 text-xs text-ink-muted">
        Heavier bather load speeds chlorine demand — factored into the forecast.
      </p>
    </div>
  )
}
