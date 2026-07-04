import { Card } from '../ui/Card'
import { NumberField } from '../ui/NumberField'
import { Select } from '../ui/Select'
import { useSettings } from '../../hooks/useSettings'
import type { PoolType } from '../../types/settings'

const POOL_TYPES: { value: PoolType; label: string }[] = [
  { value: 'chlorine', label: 'Chlorine' },
  { value: 'saltwater', label: 'Saltwater' },
  { value: 'other', label: 'Other' },
]

export function PoolSettingsPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  return (
    <Card className="divide-y divide-border-hairline">
      <h3 className="pb-2 text-sm font-semibold text-ink-primary">Pool</h3>
      <NumberField
        label="Volume"
        value={settings.pool.volumeGallons}
        onChange={(v) => updateSettings({ pool: { ...settings.pool, volumeGallons: v } })}
        suffix="gallons"
        min={0}
      />
      <Select
        label="Type"
        value={settings.pool.type}
        onChange={(v) => updateSettings({ pool: { ...settings.pool, type: v } })}
        options={POOL_TYPES}
      />
    </Card>
  )
}
