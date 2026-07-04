import { format } from 'date-fns'

interface Entry {
  name: string
  value: number
  color: string
}

interface ChartTooltipProps {
  active?: boolean
  payload?: Entry[]
  label?: string | number
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null

  const dateLabel = label !== undefined ? format(new Date(label), 'MMM d') : ''

  return (
    <div className="rounded-md border border-border-hairline bg-surface px-3 py-2 text-xs shadow-lg backdrop-blur-lg">
      <p className="mb-1 font-medium text-ink-secondary">{dateLabel}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-ink-primary">
            {entry.name}: <span className="tabular-nums">{entry.value}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
