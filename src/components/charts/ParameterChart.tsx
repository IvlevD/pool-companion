import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import { format } from 'date-fns'
import { ChartTooltip } from './ChartTooltip'
import { CHART_CHROME } from './chartTheme'
import { createAdditionDot } from './AdditionMarker'

export interface ChartPoint {
  date: string
  value: number
  predicted?: boolean
  additionLabel?: string
}

interface ParameterChartProps {
  title: string
  unit?: string
  data: ChartPoint[]
  color: string
  targetRange?: { min: number; max: number }
  yDomain?: [number, number]
}

interface ChartRow {
  date: string
  value?: number
  predictedValue?: number
  additionLabel?: string
}

// Recharts' category axis falls back to plain serial-index positioning if any
// two points across the chart's Lines share the same category (date) value -
// so historical and predicted data must live in ONE row per date (different
// columns), never two overlapping Lines with their own separately-repeated
// "bridge" date, or the x-axis order silently scrambles.
//
// Historical points carry a full ISO timestamp while predicted/forecast
// points carry a bare YYYY-MM-DD - grouping must happen on the calendar day
// (the first 10 chars of either format), or the same day collides into two
// separate rows instead of merging.
function dayKey(date: string): string {
  return date.slice(0, 10)
}

function toRows(data: ChartPoint[]): ChartRow[] {
  const sorted = [...data].sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
  const historicalPoints = sorted.filter((d) => !d.predicted)
  const predictedPoints = sorted.filter((d) => d.predicted)

  const rowsByDate = new Map<string, ChartRow>()
  for (const p of historicalPoints) {
    rowsByDate.set(dayKey(p.date), { date: dayKey(p.date), value: p.value, additionLabel: p.additionLabel })
  }
  for (const p of predictedPoints) {
    const key = dayKey(p.date)
    const existing = rowsByDate.get(key)
    if (existing) {
      existing.predictedValue = p.value
    } else {
      rowsByDate.set(key, { date: key, predictedValue: p.value })
    }
  }

  const lastHistorical = historicalPoints[historicalPoints.length - 1]
  if (lastHistorical && predictedPoints.length > 0) {
    rowsByDate.get(dayKey(lastHistorical.date))!.predictedValue = lastHistorical.value
  }

  return Array.from(rowsByDate.values()).sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
}

export function ParameterChart({ title, unit, data, color, targetRange, yDomain }: ParameterChartProps) {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null)
  const rows = toRows(data)
  const hasPredicted = rows.some((r) => r.predictedValue !== undefined)
  const lastHistoricalRow = [...rows].reverse().find((r) => r.value !== undefined)
  const todayDate = hasPredicted ? lastHistoricalRow?.date : undefined

  if (data.length === 0) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-ink-primary">
          {title}
          {unit && <span className="text-ink-muted"> ({unit})</span>}
        </p>
        <p className="text-xs text-ink-muted">No readings logged yet.</p>
      </div>
    )
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-primary">
        {title}
        {unit && <span className="text-ink-muted"> ({unit})</span>}
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke={CHART_CHROME.gridline} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d) => format(new Date(d), 'MMM d')}
            stroke={CHART_CHROME.baseline}
            tick={{ fill: CHART_CHROME.inkMuted, fontSize: 11 }}
            minTickGap={24}
          />
          <YAxis
            stroke={CHART_CHROME.baseline}
            tick={{ fill: CHART_CHROME.inkMuted, fontSize: 11 }}
            width={36}
            domain={yDomain ?? ['auto', 'auto']}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_CHROME.baseline }} />

          {targetRange && (
            <ReferenceArea
              y1={targetRange.min}
              y2={targetRange.max}
              fill={color}
              fillOpacity={0.08}
              stroke="none"
            />
          )}

          {todayDate && (
            <ReferenceLine
              x={todayDate}
              stroke={CHART_CHROME.baseline}
              strokeDasharray="2 2"
              label={{ value: 'Today', position: 'insideTopRight', fill: CHART_CHROME.inkMuted, fontSize: 10 }}
            />
          )}

          <Line
            type="monotone"
            dataKey="value"
            name={title}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            dot={createAdditionDot<ChartRow>(activeMarkerId, setActiveMarkerId, (p) => p.additionLabel)}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
          {hasPredicted && (
            <Line
              type="monotone"
              dataKey="predictedValue"
              name={`${title} (predicted)`}
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="5 4"
              strokeOpacity={0.55}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
              legendType="none"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
