import { Card } from '../ui/Card'
import { Toggle } from '../ui/Toggle'
import { useSettings } from '../../hooks/useSettings'
import type { TestParameterKey } from '../../types/testEntry'

const PARAMETERS: { key: TestParameterKey; label: string }[] = [
  { key: 'FC', label: 'Free Chlorine' },
  { key: 'TC', label: 'Total Chlorine' },
  { key: 'TA', label: 'Total Alkalinity' },
  { key: 'CH', label: 'Calcium Hardness' },
  { key: 'pH', label: 'pH' },
  { key: 'Clarity', label: 'Water Clarity' },
  { key: 'CYA', label: 'Cyanuric Acid' },
]

export function VisibleTestsPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  function setVisible(key: TestParameterKey, value: boolean) {
    updateSettings({ visibleTests: { ...settings!.visibleTests, [key]: value } })
  }

  return (
    <Card className="divide-y divide-border-hairline">
      <div className="pb-2">
        <h3 className="text-sm font-semibold text-ink-primary">Tests to track</h3>
        <p className="text-xs text-ink-muted">
          Hide tests you don't run — they'll disappear from entry and trends.
        </p>
      </div>
      {PARAMETERS.map(({ key, label }) => (
        <div key={key} className="py-2">
          <Toggle
            id={`visible-${key}`}
            checked={settings.visibleTests[key]}
            onChange={(v) => setVisible(key, v)}
            label={label}
          />
        </div>
      ))}
      <div className="py-2">
        <Toggle
          id="visible-acid-demand"
          checked={settings.demandTestsVisible.acid}
          onChange={(v) =>
            updateSettings({ demandTestsVisible: { ...settings.demandTestsVisible, acid: v } })
          }
          label="Acid Demand test"
        />
      </div>
      <div className="py-2">
        <Toggle
          id="visible-base-demand"
          checked={settings.demandTestsVisible.base}
          onChange={(v) =>
            updateSettings({ demandTestsVisible: { ...settings.demandTestsVisible, base: v } })
          }
          label="Base Demand test"
        />
      </div>
    </Card>
  )
}
