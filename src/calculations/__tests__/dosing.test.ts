import { describe, it, expect } from 'vitest'
import {
  chlorineDoseOz,
  sodiumBicarbonateForTA,
  calciumChlorideForCH,
  acidDoseFromDemand,
  getRecommendations,
} from '../dosing'
import { DEFAULT_DROP_FACTORS, DEFAULT_TARGET_RANGES } from '../constants'
import type { AppSettings } from '../../types/settings'
import type { TestSession } from '../../types/testEntry'

function baseSettings(overrides: Partial<AppSettings> = {}): AppSettings {
  return {
    id: 1,
    pool: { volumeGallons: 20_000, type: 'chlorine' },
    location: { manualOverride: false },
    equipment: { hasHeater: false },
    targetRanges: DEFAULT_TARGET_RANGES,
    dropFactors: DEFAULT_DROP_FACTORS,
    demandFactors: { acidDemandOzMuriaticPerDropPer10kGal: 1.5, baseDemandOzSodaAshPerDropPer10kGal: 1.5 },
    visibleTests: { FC: true, TC: true, TA: true, CH: true, pH: true, CYA: true, Clarity: true },
    demandTestsVisible: { acid: true, base: true },
    theme: 'dark',
    ...overrides,
  }
}

describe('chlorineDoseOz', () => {
  it('scales linearly with pool volume', () => {
    const dose10k = chlorineDoseOz(1, 3, 10_000, 10)
    const dose20k = chlorineDoseOz(1, 3, 20_000, 10)
    expect(dose20k).toBeCloseTo(dose10k * 2)
  })

  it('requires more of a weaker product to hit the same ppm increase', () => {
    const weak = chlorineDoseOz(1, 3, 10_000, 6)
    const strong = chlorineDoseOz(1, 3, 10_000, 12)
    expect(weak).toBeGreaterThan(strong)
  })

  it('returns 0 when already at or above target', () => {
    expect(chlorineDoseOz(4, 3, 10_000, 10)).toBe(0)
  })
})

describe('sodiumBicarbonateForTA', () => {
  it('computes a positive dose when TA is below target', () => {
    expect(sodiumBicarbonateForTA(60, 100, 10_000)).toBeCloseTo(6)
  })

  it('returns 0 when TA already meets target', () => {
    expect(sodiumBicarbonateForTA(120, 100, 10_000)).toBe(0)
  })
})

describe('calciumChlorideForCH', () => {
  it('computes a positive dose when CH is below target', () => {
    expect(calciumChlorideForCH(150, 250, 10_000)).toBeCloseTo(12.5)
  })
})

describe('acidDoseFromDemand', () => {
  it('scales with drops and pool volume', () => {
    expect(acidDoseFromDemand(10, 20_000, 1.5)).toBeCloseTo(30)
  })
})

describe('getRecommendations', () => {
  it('recommends raising FC when below target, scaled to product strength on hand', () => {
    const settings = baseSettings()
    const session: TestSession = {
      timestamp: Date.now(),
      readings: [{ parameter: 'FC', method: 'dropCount', rawInput: 2, computedPpm: 0.4 }],
    }
    const recs = getRecommendations(session, settings, [
      { name: 'Liquid chlorine', category: 'chlorine', concentrationPercent: 12 },
    ])
    const fcRec = recs.find((r) => r.parameter === 'FC')
    expect(fcRec).toBeDefined()
    expect(fcRec!.confidence).toBe('standard')
    expect(fcRec!.amount).toBeGreaterThan(0)
  })

  it('produces no recommendation when everything is in range', () => {
    const settings = baseSettings()
    const session: TestSession = {
      timestamp: Date.now(),
      readings: [
        { parameter: 'FC', method: 'dropCount', rawInput: 15, computedPpm: 3 },
        { parameter: 'TA', method: 'dropCount', rawInput: 10, computedPpm: 100 },
        { parameter: 'pH', method: 'direct', rawInput: 7.4, computedPpm: 7.4 },
      ],
    }
    expect(getRecommendations(session, settings, [])).toEqual([])
  })

  it('prefers the base demand test dose over the generic pH estimate when available', () => {
    const settings = baseSettings()
    const session: TestSession = {
      timestamp: Date.now(),
      readings: [{ parameter: 'pH', method: 'direct', rawInput: 7.0, computedPpm: 7.0 }],
      baseDemandDrops: 4,
    }
    const recs = getRecommendations(session, settings, [])
    const phRec = recs.find((r) => r.parameter === 'pH')
    expect(phRec?.text).toContain('base demand test')
  })

  it('flags CH-too-high as a drain/refill situation with no computed dose', () => {
    const settings = baseSettings()
    const session: TestSession = {
      timestamp: Date.now(),
      readings: [{ parameter: 'CH', method: 'dropCount', rawInput: 45, computedPpm: 450 }],
    }
    const recs = getRecommendations(session, settings, [])
    const chRec = recs.find((r) => r.parameter === 'CH')
    expect(chRec?.amount).toBeUndefined()
    expect(chRec?.confidence).toBe('assumption')
  })
})
