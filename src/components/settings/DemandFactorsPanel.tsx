import { Card } from '../ui/Card'
import { NumberField } from '../ui/NumberField'
import { Badge } from '../ui/Badge'
import { useSettings } from '../../hooks/useSettings'

export function DemandFactorsPanel() {
  const { settings, updateSettings } = useSettings()
  if (!settings) return null

  return (
    <Card className="divide-y divide-border-hairline">
      <div className="flex items-center gap-2 pb-2">
        <h3 className="text-sm font-semibold text-ink-primary">Acid / base demand factors</h3>
        <Badge tone="warning">estimate — verify</Badge>
      </div>
      <p className="pb-2 text-xs text-ink-muted">
        No official Taylor demand table was available — these are placeholder figures. Refine
        them against your own results before trusting the dosing recommendation.
      </p>
      <NumberField
        label="Acid demand"
        value={settings.demandFactors.acidDemandOzMuriaticPerDropPer10kGal}
        onChange={(v) =>
          updateSettings({
            demandFactors: { ...settings.demandFactors, acidDemandOzMuriaticPerDropPer10kGal: v },
          })
        }
        suffix="oz muriatic / drop / 10k gal"
        step={0.1}
        min={0}
      />
      <NumberField
        label="Base demand"
        value={settings.demandFactors.baseDemandOzSodaAshPerDropPer10kGal}
        onChange={(v) =>
          updateSettings({
            demandFactors: { ...settings.demandFactors, baseDemandOzSodaAshPerDropPer10kGal: v },
          })
        }
        suffix="oz soda ash / drop / 10k gal"
        step={0.1}
        min={0}
      />
    </Card>
  )
}
