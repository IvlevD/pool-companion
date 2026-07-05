import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { useLiveQuery } from 'dexie-react-hooks'
import { useTestSessions } from '../hooks/useTestSessions'
import { useSettings } from '../hooks/useSettings'
import { useWeather } from '../weather/useWeather'
import { getAllHighUseDayLogs } from '../db/repositories/highUseDayRepo'
import { getAllChemicalAdditions } from '../db/repositories/chemicalAdditionRepo'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { ParameterChart, type ChartPoint } from '../components/charts/ParameterChart'
import { ChlorineGroupChart, type ChlorinePoint } from '../components/charts/ChlorineGroupChart'
import { DataTableView, type DataTableRow } from '../components/charts/DataTableView'
import { SERIES_COLOR } from '../components/charts/chartTheme'
import { predictSeries } from '../calculations/prediction'
import { getSwimSafety } from '../calculations/swimSafety'
import { round2 } from '../utils/format'
import type { TestParameterKey, HighUseDayLog } from '../types/testEntry'
import type { ChemicalAddition } from '../types/chemicalAddition'

const SINGLE_PARAMS: { key: Exclude<TestParameterKey, 'FC' | 'TC'>; label: string; unit: string }[] = [
  { key: 'TA', label: 'Total Alkalinity', unit: 'ppm' },
  { key: 'CH', label: 'Calcium Hardness', unit: 'ppm' },
  { key: 'pH', label: 'pH', unit: '' },
  { key: 'Clarity', label: 'Water Clarity', unit: '' },
  { key: 'CYA', label: 'Cyanuric Acid', unit: 'ppm' },
]

const NO_HIGH_USE_LOGS: HighUseDayLog[] = []
const NO_ADDITIONS: ChemicalAddition[] = []

export function TrendsPage() {
  const { sessions } = useTestSessions()
  const { settings } = useSettings()
  const { forecast, loading: weatherLoading, error: weatherError } = useWeather()
  const highUseLogs = useLiveQuery(() => getAllHighUseDayLogs(), []) ?? NO_HIGH_USE_LOGS
  const chemicalAdditions = useLiveQuery(() => getAllChemicalAdditions(), []) ?? NO_ADDITIONS
  const [showTable, setShowTable] = useState(false)

  const highUseDates = useMemo(
    () => new Set(highUseLogs.filter((l) => l.highUseDayExpected).map((l) => l.date)),
    [highUseLogs],
  )

  // date string -> "amount unit" (or fallback text) for whichever session that addition was logged against
  const additionLabelsByParam = useMemo(() => {
    const map: Record<string, Map<string, string>> = { FC: new Map(), TA: new Map(), CH: new Map(), pH: new Map(), CYA: new Map() }
    for (const addition of chemicalAdditions) {
      const date = new Date(addition.sessionTimestamp).toISOString()
      const label = addition.amount !== undefined ? `${addition.amount} ${addition.unit ?? ''}`.trim() : addition.text
      map[addition.parameter]?.set(date, label)
    }
    return map
  }, [chemicalAdditions])

  const readingsByParam = useMemo(() => {
    const map: Record<TestParameterKey, ChartPoint[]> = {
      FC: [],
      TC: [],
      TA: [],
      CH: [],
      pH: [],
      CYA: [],
      Clarity: [],
    }
    for (const session of sessions) {
      const date = new Date(session.timestamp).toISOString()
      for (const reading of session.readings) {
        map[reading.parameter].push({
          date,
          value: round2(reading.computedPpm),
          additionLabel: additionLabelsByParam[reading.parameter]?.get(date),
        })
      }
    }
    for (const key of Object.keys(map) as TestParameterKey[]) {
      map[key].sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    }
    return map
  }, [sessions, additionLabelsByParam])

  const predictedByParam = useMemo(() => {
    if (!settings || forecast.length === 0) {
      return {} as Record<TestParameterKey, ChartPoint[]>
    }
    const result = {} as Record<TestParameterKey, ChartPoint[]>
    const allParams: TestParameterKey[] = ['FC', 'TC', 'TA', 'CH', 'pH', 'CYA']
    for (const param of allParams) {
      const history = readingsByParam[param].map((p) => ({ date: p.date.slice(0, 10), ppm: p.value }))
      if (history.length === 0) {
        result[param] = []
        continue
      }
      result[param] = predictSeries(param, history, forecast, highUseDates, settings.pool.type).map((p) => ({
        date: p.date,
        value: round2(p.ppm),
        predicted: true,
      }))
    }
    return result
  }, [readingsByParam, forecast, highUseDates, settings])

  const chlorinePoints: ChlorinePoint[] = useMemo(() => {
    const fcByDate = new Map(readingsByParam.FC.map((p) => [p.date, p.value]))
    const tcByDate = new Map(readingsByParam.TC.map((p) => [p.date, p.value]))
    const dates = [...new Set([...fcByDate.keys(), ...tcByDate.keys()])].sort(
      (a, b) => Date.parse(a) - Date.parse(b),
    )
    const historical: ChlorinePoint[] = dates.map((date) => ({
      date,
      FC: fcByDate.get(date) ?? 0,
      TC: tcByDate.get(date) ?? 0,
      fcAdditionLabel: additionLabelsByParam.FC?.get(date),
    }))
    const fcPredicted = predictedByParam.FC ?? []
    const tcPredicted = predictedByParam.TC ?? []
    const predictedDates = [...new Set([...fcPredicted.map((p) => p.date), ...tcPredicted.map((p) => p.date)])]
    const fcPredByDate = new Map(fcPredicted.map((p) => [p.date, p.value]))
    const tcPredByDate = new Map(tcPredicted.map((p) => [p.date, p.value]))
    const predicted: ChlorinePoint[] = predictedDates.map((date) => ({
      date,
      FC: fcPredByDate.get(date) ?? 0,
      TC: tcPredByDate.get(date) ?? 0,
      predicted: true,
    }))
    return [...historical, ...predicted]
  }, [readingsByParam, predictedByParam, additionLabelsByParam])

  if (!settings) return null
  if (sessions.length === 0) {
    return <p className="text-sm text-ink-secondary">Log a test to see trends here.</p>
  }

  const swimSafety = getSwimSafety(sessions[sessions.length - 1])

  const locationConfigured = Boolean(settings.location.label || settings.location.lat !== undefined)
  let predictionStatus: string | null = null
  if (!locationConfigured) {
    predictionStatus = 'Set a location in Settings to see predicted trends.'
  } else if (weatherLoading) {
    predictionStatus = 'Fetching forecast for predicted trends…'
  } else if (weatherError) {
    predictionStatus = `Forecast unavailable (${weatherError}) — predicted trends are paused.`
  }

  const tableRows: DataTableRow[] = chlorinePoints.map((p) => ({
    date: p.date,
    predicted: p.predicted,
    values: {
      FC: p.FC,
      TC: p.TC,
      ...Object.fromEntries(
        SINGLE_PARAMS.map(({ key }) => [
          key,
          [...readingsByParam[key], ...(predictedByParam[key] ?? [])].find((r) => r.date === p.date)?.value,
        ]).filter(([, v]) => v !== undefined),
      ),
    },
  }))

  return (
    <div className="space-y-6">
      <Card
        className={clsx(
          'flex items-start gap-3',
          swimSafety.status === 'safe' && 'border-status-good/50',
          swimSafety.status === 'unsafe' && 'border-status-critical/50',
        )}
      >
        <span
          className={clsx(
            'mt-0.5 text-lg leading-none',
            swimSafety.status === 'safe' && 'text-status-good',
            swimSafety.status === 'unsafe' && 'text-status-critical',
            swimSafety.status === 'unknown' && 'text-ink-muted',
          )}
        >
          {swimSafety.status === 'safe' ? '✓' : swimSafety.status === 'unsafe' ? '⚠' : '–'}
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-primary">
            {swimSafety.status === 'safe'
              ? 'Safe to swim'
              : swimSafety.status === 'unsafe'
                ? 'Avoid swimming right now'
                : 'Swim safety unknown'}
          </p>
          {swimSafety.reasons.length > 0 && (
            <ul className="mt-1 space-y-0.5 text-xs text-ink-muted">
              {swimSafety.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          {predictionStatus && <p className="text-xs text-ink-muted">{predictionStatus}</p>}
          <Button variant="secondary" className="ml-auto" onClick={() => setShowTable((v) => !v)}>
            {showTable ? 'Show charts' : 'Show as table'}
          </Button>
        </div>
        {!showTable && forecast.length > 0 && (
          <p className="text-xs text-ink-muted">
            Dashed line = predicted trend, based on the weather forecast.
          </p>
        )}
      </div>

      {showTable ? (
        <Card>
          <DataTableView
            columns={['FC', 'TC', ...SINGLE_PARAMS.filter((p) => settings.visibleTests[p.key]).map((p) => p.key)]}
            rows={tableRows}
          />
        </Card>
      ) : (
        <>
          {(settings.visibleTests.FC || settings.visibleTests.TC) && (
            <Card>
              <ChlorineGroupChart data={chlorinePoints} />
            </Card>
          )}

          {SINGLE_PARAMS.filter((p) => settings.visibleTests[p.key]).map((p) => (
            <Card key={p.key}>
              <ParameterChart
                title={p.label}
                unit={p.unit}
                data={[...readingsByParam[p.key], ...(predictedByParam[p.key] ?? [])].sort(
                  (a, b) => Date.parse(a.date) - Date.parse(b.date),
                )}
                color={SERIES_COLOR[p.key]}
                targetRange={settings.targetRanges[p.key]}
                yDomain={p.key === 'Clarity' ? [0, 10] : undefined}
              />
            </Card>
          ))}
        </>
      )}
    </div>
  )
}
