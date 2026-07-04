import { Card } from '../ui/Card'
import { TextField } from '../ui/TextField'
import { NumberField } from '../ui/NumberField'
import { Toggle } from '../ui/Toggle'
import { useSettings } from '../../hooks/useSettings'

export function EquipmentPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  const { equipment } = settings

  return (
    <Card className="divide-y divide-border-hairline">
      <h3 className="pb-2 text-sm font-semibold text-ink-primary">Equipment</h3>
      <TextField
        label="Pump type"
        value={equipment.pumpType ?? ''}
        onChange={(v) => updateSettings({ equipment: { ...equipment, pumpType: v } })}
        placeholder="e.g. variable-speed"
      />
      <NumberField
        label="Pump schedule"
        value={equipment.pumpScheduleHoursPerDay}
        onChange={(v) =>
          updateSettings({ equipment: { ...equipment, pumpScheduleHoursPerDay: v } })
        }
        suffix="hrs/day"
        min={0}
        max={24}
      />
      <div className="py-2">
        <Toggle
          id="has-heater"
          checked={equipment.hasHeater}
          onChange={(v) => updateSettings({ equipment: { ...equipment, hasHeater: v } })}
          label="Has heater"
        />
      </div>
      {equipment.hasHeater && (
        <NumberField
          label="Heater target temp"
          value={equipment.heaterTargetTempF}
          onChange={(v) =>
            updateSettings({ equipment: { ...equipment, heaterTargetTempF: v } })
          }
          suffix="°F"
          min={50}
          max={104}
        />
      )}
    </Card>
  )
}
