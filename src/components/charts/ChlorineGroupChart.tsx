import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import { format } from 'date-fns'
import { ChartTooltip } from './ChartTooltip'
import { ChartLegend } from './ChartLegend'
import { CHART_CHROME, SERIES_COLOR } from './chartTheme'
import { combinedChlorinePpm } from '../../calculations/dropConversion'
import { createAdditionDot } from './AdditionMarker'

export interface ChlorinePoint {
  date: string
  FC: number
  TC: number
  predicted?: boolean
  fcAdditionLabel?: string
}

interface EnrichedChlorinePoint extends ChlorinePoint {
  CC: number
}

interface ChlorineGroupChartProps {
  data: ChlorinePoint[]
}

const SERIES = [
  { key: 'FC', label: 'Free Chlorine', color: SERIES_COLOR.FC },
  { key: 'TC', label: 'Total Chlorine', color: SERIES_COLOR.TC },
  { key: 'CC', label: 'Combined Chlorine', color: SERIES_COLOR.CC },
] as const

interface ChlorineRow {
  date: string
  FC?: number
  TC?: number
  CC?: number
  FC_predicted?: number
  TC_predicted?: number
  CC_predicted?: number
  fcAdditionLabel?: string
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

function toRows(data: EnrichedChlorinePoint[]): ChlorineRow[] {
  const sorted = [...data].sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
  const historicalPoints = sorted.filter((d) => !d.predicted)
  const predictedPoints = sorted.filter((d) => d.predicted)

  const rowsByDate = new Map<string, ChlorineRow>()
  for (const p of historicalPoints) {
    const key = dayKey(p.date)
    rowsByDate.set(key, { date: key, FC: p.FC, TC: p.TC, CC: p.CC, fcAdditionLabel: p.fcAdditionLabel })
  }
  for (const p of predictedPoints) {
    const key = dayKey(p.date)
    const existing = rowsByDate.get(key)
    if (existing) {
      existing.FC_predicted = p.FC
      existing.TC_predicted = p.TC
      existing.CC_predicted = p.CC
    } else {
      rowsByDate.set(key, { date: key, FC_predicted: p.FC, TC_predicted: p.TC, CC_predicted: p.CC })
    }
  }

  const lastHistorical = historicalPoints[historicalPoints.length - 1]
  if (lastHistorical && predictedPoints.length > 0) {
    const row = rowsByDate.get(dayKey(lastHistorical.date))!
    row.FC_predicted = lastHistorical.FC
    row.TC_predicted = lastHistorical.TC
    row.CC_predicted = lastHistorical.CC
  }

  return Array.from(rowsByDate.values()).sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
}

function directLabel(seriesLabel: string, color: string, lastIndex: number) {
  return (props: { x?: string | number; y?: string | number; index?: number }) => {
    if (props.index !== lastIndex) return <g />
    return (
      <text x={Number(props.x ?? 0) + 6} y={props.y} dy={4} fontSize={11} fill={color}>
        {seriesLabel}
      </text>
    )
  }
}

export function ChlorineGroupChart({ data }: ChlorineGroupChartProps) {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null)

  if (data.length === 0) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-ink-primary">Chlorine (ppm)</p>
        <p className="text-xs text-ink-muted">No readings logged yet.</p>
      </div>
    )
  }

  const enriched: EnrichedChlorinePoint[] = data.map((d) => ({ ...d, CC: combinedChlorinePpm(d.FC, d.TC) }))
  const rows = toRows(enriched)
  const hasPredicted = rows.some((r) => r.FC_predicted !== undefined || r.TC_predicted !== undefined)
  const lastHistoricalIndex = rows.reduce(
    (acc, r, i) => (r.FC !== undefined || r.TC !== undefined ? i : acc),
    -1,
  )
  const todayDate = hasPredicted ? rows[lastHistoricalIndex]?.date : undefined

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-primary">Chlorine (ppm)</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={rows} margin={{ top: 8, right: 48, bottom: 0, left: -12 }}>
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
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_CHROME.baseline }} />

          {todayDate && (
            <ReferenceLine
              x={todayDate}
              stroke={CHART_CHROME.baseline}
              strokeDasharray="2 2"
              label={{ value: 'Today', position: 'insideTopRight', fill: CHART_CHROME.inkMuted, fontSize: 10 }}
            />
          )}

          {SERIES.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              strokeLinecap="round"
              dot={
                s.key === 'FC'
                  ? createAdditionDot<ChlorineRow>(activeMarkerId, setActiveMarkerId, (p) => p.fcAdditionLabel)
                  : false
              }
              activeDot={{ r: 5 }}
              isAnimationActive={false}
              label={directLabel(s.label, s.color, lastHistoricalIndex)}
            />
          ))}
          {hasPredicted &&
            SERIES.map((s) => (
              <Line
                key={`${s.key}-predicted`}
                type="monotone"
                dataKey={`${s.key}_predicted`}
                name={`${s.label} (predicted)`}
                stroke={s.color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="5 4"
                strokeOpacity={0.55}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
                legendType="none"
              />
            ))}
        </LineChart>
      </ResponsiveContainer>
      <ChartLegend items={SERIES.map((s) => ({ label: s.label, color: s.color }))} />
    </div>
  )
}
