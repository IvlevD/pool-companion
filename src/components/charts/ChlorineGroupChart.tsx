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
  const historical = enriched.filter((d) => !d.predicted)
  const predicted = enriched.filter((d) => d.predicted)
  const predictedWithBridge =
    historical.length > 0 ? [historical[historical.length - 1], ...predicted] : predicted
  const lastHistoricalIndex = historical.length - 1
  const todayDate = predicted.length > 0 ? historical[historical.length - 1]?.date : undefined

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-primary">Chlorine (ppm)</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={enriched} margin={{ top: 8, right: 48, bottom: 0, left: -12 }}>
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
              data={historical}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              strokeLinecap="round"
              dot={
                s.key === 'FC'
                  ? createAdditionDot<EnrichedChlorinePoint>(activeMarkerId, setActiveMarkerId, (p) => p.fcAdditionLabel)
                  : false
              }
              activeDot={{ r: 5 }}
              isAnimationActive={false}
              label={directLabel(s.label, s.color, lastHistoricalIndex)}
            />
          ))}
          {predictedWithBridge.length > 1 &&
            SERIES.map((s) => (
              <Line
                key={`${s.key}-predicted`}
                data={predictedWithBridge}
                type="monotone"
                dataKey={s.key}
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
