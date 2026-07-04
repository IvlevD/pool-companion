import { Card } from '../ui/Card'
import { NumberField } from '../ui/NumberField'
import { useSettings } from '../../hooks/useSettings'
import type { DropCountParameterKey } from '../../types/testEntry'

const PARAMETERS: DropCountParameterKey[] = ['FC', 'TC', 'TA', 'CH']

export function DropFactorsPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  function setFactor(param: DropCountParameterKey, value: number) {
    updateSettings({ dropFactors: { ...settings!.dropFactors, [param]: value } })
  }

  return (
    <Card className="divide-y divide-border-hairline">
      <div className="pb-2">
        <h3 className="text-sm font-semibold text-ink-primary">Drop conversion factors</h3>
        <p className="text-xs text-ink-muted">
          ppm per drop — defaults match the standard K-2006 25 mL FAS-DPD sample. Adjust if your
          kit or reagent lot differs.
        </p>
      </div>
      {PARAMETERS.map((param) => (
        <NumberField
          key={param}
          label={param}
          value={settings.dropFactors[param]}
          onChange={(v) => setFactor(param, v)}
          suffix="ppm/drop"
          step={0.1}
          min={0}
        />
      ))}
    </Card>
  )
}
