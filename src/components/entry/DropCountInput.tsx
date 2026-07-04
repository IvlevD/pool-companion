import { Stepper } from '../ui/Stepper'
import { dropsToPpm } from '../../calculations/dropConversion'
import type { DropCountParameterKey } from '../../types/testEntry'
import type { AppSettings } from '../../types/settings'

const LABELS: Record<DropCountParameterKey, string> = {
  FC: 'Free Chlorine',
  TC: 'Total Chlorine',
  TA: 'Total Alkalinity',
  CH: 'Calcium Hardness',
}

interface DropCountInputProps {
  parameter: DropCountParameterKey
  drops: number
  onChange: (drops: number) => void
  dropFactors: AppSettings['dropFactors']
}

export function DropCountInput({ parameter, drops, onChange, dropFactors }: DropCountInputProps) {
  const ppm = dropsToPpm(parameter, drops, dropFactors)

  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-sm font-medium text-ink-primary">{LABELS[parameter]}</p>
        <p className="text-xs text-ink-muted">
          {drops} drops = <span className="tabular-nums text-ink-secondary">{ppm}</span> ppm
        </p>
      </div>
      <Stepper value={drops} onChange={onChange} min={0} max={60} label={LABELS[parameter]} />
    </div>
  )
}
