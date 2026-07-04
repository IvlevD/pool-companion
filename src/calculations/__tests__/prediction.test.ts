import { describe, it, expect } from 'vitest'
import { computeTrend, weatherAdjustment, highUseDayAdjustment, predictSeries } from '../prediction'
import type { DailyForecast } from '../../types/weather'

const SUNNY_DAY: DailyForecast = {
  date: '2026-07-04',
  tempMaxF: 90,
  tempMinF: 75,
  uvIndexMax: 8,
  precipitationProbabilityMax: 0,
}

const RAINY_DAY: DailyForecast = {
  date: '2026-07-04',
  tempMaxF: 78,
  tempMinF: 68,
  uvIndexMax: 2,
  precipitationProbabilityMax: 100,
}

describe('computeTrend', () => {
  it('returns zero slope with no history', () => {
    expect(computeTrend([]).slopePerDay).toBe(0)
  })

  it('returns zero slope with a single point', () => {
    const trend = computeTrend([{ date: '2026-07-01', ppm: 3 }])
    expect(trend.slopePerDay).toBe(0)
    expect(trend.lastValue).toBe(3)
  })

  it('detects a downward trend', () => {
    const trend = computeTrend([
      { date: '2026-07-01', ppm: 4 },
      { date: '2026-07-02', ppm: 3 },
      { date: '2026-07-03', ppm: 2 },
    ])
    expect(trend.slopePerDay).toBeCloseTo(-1)
    expect(trend.lastValue).toBe(2)
  })

  it('anchors to the last observed value, not the regression fit', () => {
    const trend = computeTrend([
      { date: '2026-07-01', ppm: 4 },
      { date: '2026-07-02', ppm: 3 },
      { date: '2026-07-03', ppm: 2.5 },
    ])
    expect(trend.lastValue).toBe(2.5)
  })
})

describe('weatherAdjustment', () => {
  it('predicts more FC loss on a high-UV day than a low-UV rainy day', () => {
    const sunnyLoss = weatherAdjustment('FC', SUNNY_DAY, 'chlorine')
    const rainyLoss = weatherAdjustment('FC', RAINY_DAY, 'chlorine')
    expect(sunnyLoss).toBeLessThan(rainyLoss)
    expect(sunnyLoss).toBeLessThan(0)
  })

  it('predicts TA loss on a rainy day and none on a dry day', () => {
    expect(weatherAdjustment('TA', RAINY_DAY, 'chlorine')).toBeLessThan(0)
    expect(weatherAdjustment('TA', SUNNY_DAY, 'chlorine')).toBeCloseTo(0)
  })

  it('returns no CYA adjustment regardless of weather', () => {
    expect(weatherAdjustment('CYA', SUNNY_DAY, 'chlorine')).toBe(0)
    expect(weatherAdjustment('CYA', RAINY_DAY, 'chlorine')).toBe(0)
  })
})

describe('highUseDayAdjustment', () => {
  it('applies extra FC loss only when flagged', () => {
    expect(highUseDayAdjustment('FC', true)).toBeLessThan(0)
    expect(highUseDayAdjustment('FC', false)).toBe(0)
  })

  it('does not affect TA', () => {
    expect(highUseDayAdjustment('TA', true)).toBe(0)
  })
})

describe('predictSeries', () => {
  it('produces one predicted point per forecast day, clamped to non-negative FC', () => {
    const history = [
      { date: '2026-07-01', ppm: 1 },
      { date: '2026-07-02', ppm: 0.5 },
    ]
    const forecast: DailyForecast[] = [
      { ...SUNNY_DAY, date: '2026-07-03' },
      { ...SUNNY_DAY, date: '2026-07-04' },
      { ...SUNNY_DAY, date: '2026-07-05' },
    ]
    const points = predictSeries('FC', history, forecast, new Set(), 'chlorine')
    expect(points).toHaveLength(3)
    for (const p of points) {
      expect(p.ppm).toBeGreaterThanOrEqual(0)
      expect(p.kind).toBe('predicted')
    }
  })

  it('returns an empty array when there is no forecast', () => {
    expect(predictSeries('FC', [{ date: '2026-07-01', ppm: 2 }], [], new Set(), 'chlorine')).toEqual([])
  })
})
