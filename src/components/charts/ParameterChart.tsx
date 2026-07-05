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

export function ParameterChart({ title, unit, data, color, targetRange, yDomain }: ParameterChartProps) {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null)
  const historical = data.filter((d) => !d.predicted)
  const predicted = data.filter((d) => d.predicted)
  // include the last historical point so the predicted line connects with no gap
  const predictedWithBridge = historical.length > 0 ? [historical[historical.length - 1], ...predicted] : predicted
  const todayDate = predicted.length > 0 ? historical[historical.length - 1]?.date : undefined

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
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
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
            data={historical}
            type="monotone"
            dataKey="value"
            name={title}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            dot={createAdditionDot<ChartPoint>(activeMarkerId, setActiveMarkerId, (p) => p.additionLabel)}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
          {predictedWithBridge.length > 1 && (
            <Line
              data={predictedWithBridge}
              type="monotone"
              dataKey="value"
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
