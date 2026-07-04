import { Card } from '../ui/Card'
import { useSettings } from '../../hooks/useSettings'
import type { TestParameterKey } from '../../types/testEntry'

const PARAMETERS: TestParameterKey[] = ['FC', 'TC', 'TA', 'CH', 'pH', 'Clarity', 'CYA']

export function TargetRangesPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  function setRange(param: TestParameterKey, field: 'min' | 'max', value: number) {
    updateSettings({
      targetRanges: {
        ...settings!.targetRanges,
        [param]: { ...settings!.targetRanges[param], [field]: value },
      },
    })
  }

  return (
    <Card>
      <h3 className="pb-1 text-sm font-semibold text-ink-primary">Target ranges</h3>
      <p className="pb-2 text-xs text-ink-muted">
        Industry-standard starting points — vary by source and pool type, edit freely.
      </p>
      <div className="divide-y divide-border-hairline">
        {PARAMETERS.map((param) => (
          <div key={param} className="flex items-center justify-between gap-4 py-2">
            <span className="text-sm text-ink-primary">{param}</span>
            <span className="flex items-center gap-2">
              <input
                type="number"
                value={settings.targetRanges[param].min}
                onChange={(e) => setRange(param, 'min', Number(e.target.value))}
                className="w-16 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
              />
              <span className="text-ink-muted">–</span>
              <input
                type="number"
                value={settings.targetRanges[param].max}
                onChange={(e) => setRange(param, 'max', Number(e.target.value))}
                className="w-16 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
              />
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
