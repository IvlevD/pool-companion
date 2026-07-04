import type { TestParameterKey } from '../types/testEntry'
import type { PoolType } from '../types/settings'
import type { DailyForecast } from '../types/weather'
import type { PredictionPoint } from '../types/prediction'
import {
  FC_PPM_LOSS_PER_UV_INDEX_PER_DAY,
  TA_PPM_LOSS_PER_FULL_RAIN_DAY,
  PH_LOSS_PER_FULL_RAIN_DAY,
  CH_PPM_GAIN_PER_DEGREE_ABOVE_85F,
  HIGH_USE_DAY_FC_PPM_LOSS,
  HIGH_USE_DAY_PH_LOSS,
} from './constants'

export interface HistoryPoint {
  date: string
  ppm: number
}

export interface Trend {
  slopePerDay: number
  lastValue: number
  lastDate: string
}

// STANDARD ordinary-least-squares fit over the trailing window; the slope
// drives the forecast, the intercept is discarded in favor of the last
// observed value so the predicted line starts with no visual jump.
export function computeTrend(history: HistoryPoint[], windowDays = 14): Trend {
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date))
  if (sorted.length === 0) {
    return { slopePerDay: 0, lastValue: 0, lastDate: new Date().toISOString() }
  }

  const lastDate = sorted[sorted.length - 1].date
  const lastValue = sorted[sorted.length - 1].ppm
  const windowStart = Date.parse(lastDate) - windowDays * 86_400_000
  const windowed = sorted.filter((p) => Date.parse(p.date) >= windowStart)

  if (windowed.length < 2) {
    return { slopePerDay: 0, lastValue, lastDate }
  }

  const xs = windowed.map((p) => Date.parse(p.date) / 86_400_000)
  const ys = windowed.map((p) => p.ppm)
  const n = xs.length
  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  const num = xs.reduce((sum, x, i) => sum + (x - meanX) * (ys[i] - meanY), 0)
  const den = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0)
  const slopePerDay = den === 0 ? 0 : num / den

  return { slopePerDay, lastValue, lastDate }
}

// ASSUMPTION: heuristic per-day weather effect - see constants.ts for the
// tunable coefficients. Not derived from measured pool data.
export function weatherAdjustment(
  parameter: TestParameterKey,
  forecastDay: DailyForecast,
  _poolType: PoolType,
): number {
  const rainFactor = forecastDay.precipitationProbabilityMax / 100

  switch (parameter) {
    case 'FC':
    case 'TC':
      return -FC_PPM_LOSS_PER_UV_INDEX_PER_DAY * forecastDay.uvIndexMax
    case 'TA':
      return -TA_PPM_LOSS_PER_FULL_RAIN_DAY * rainFactor
    case 'pH':
      return -PH_LOSS_PER_FULL_RAIN_DAY * rainFactor
    case 'CH':
      return Math.max(0, forecastDay.tempMaxF - 85) * CH_PPM_GAIN_PER_DEGREE_ABOVE_85F
    case 'CYA':
    case 'Clarity':
      return 0
  }
}

// ASSUMPTION: heuristic same-day effect of an expected high-use day
export function highUseDayAdjustment(parameter: TestParameterKey, isHighUseDay: boolean): number {
  if (!isHighUseDay) return 0
  if (parameter === 'FC' || parameter === 'TC') return -HIGH_USE_DAY_FC_PPM_LOSS
  if (parameter === 'pH') return -HIGH_USE_DAY_PH_LOSS
  return 0
}

const CLAMP: Partial<Record<TestParameterKey, { min: number; max: number }>> = {
  FC: { min: 0, max: 20 },
  TC: { min: 0, max: 20 },
  TA: { min: 0, max: 500 },
  CH: { min: 0, max: 1000 },
  pH: { min: 6.0, max: 8.6 },
  CYA: { min: 0, max: 300 },
}

function clamp(parameter: TestParameterKey, value: number): number {
  const bounds = CLAMP[parameter]
  if (!bounds) return value
  return Math.min(bounds.max, Math.max(bounds.min, value))
}

export function predictSeries(
  parameter: TestParameterKey,
  history: HistoryPoint[],
  forecast: DailyForecast[],
  highUseDates: Set<string>,
  poolType: PoolType,
): PredictionPoint[] {
  const trend = computeTrend(history)
  if (forecast.length === 0) return []

  let value = trend.lastValue
  const points: PredictionPoint[] = []

  for (const day of forecast) {
    value =
      value +
      trend.slopePerDay +
      weatherAdjustment(parameter, day, poolType) +
      highUseDayAdjustment(parameter, highUseDates.has(day.date))
    value = clamp(parameter, value)
    points.push({ date: day.date, parameter, ppm: value, kind: 'predicted' })
  }

  return points
}
