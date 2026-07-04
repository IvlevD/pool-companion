import { describe, it, expect } from 'vitest'
import { dropsToPpm, combinedChlorinePpm } from '../dropConversion'
import { DEFAULT_DROP_FACTORS } from '../constants'

describe('dropsToPpm', () => {
  it('converts free chlorine drops at 0.2 ppm/drop', () => {
    expect(dropsToPpm('FC', 20, DEFAULT_DROP_FACTORS)).toBeCloseTo(4.0)
  })

  it('converts total alkalinity drops at 10 ppm/drop', () => {
    expect(dropsToPpm('TA', 8, DEFAULT_DROP_FACTORS)).toBe(80)
  })

  it('converts calcium hardness drops at 10 ppm/drop', () => {
    expect(dropsToPpm('CH', 25, DEFAULT_DROP_FACTORS)).toBe(250)
  })

  it('respects custom factors from settings', () => {
    expect(dropsToPpm('FC', 10, { ...DEFAULT_DROP_FACTORS, FC: 0.5 })).toBe(5)
  })

  it('returns 0 for 0 drops', () => {
    expect(dropsToPpm('FC', 0, DEFAULT_DROP_FACTORS)).toBe(0)
  })
})

describe('combinedChlorinePpm', () => {
  it('computes CC as TC minus FC', () => {
    expect(combinedChlorinePpm(2.0, 2.6)).toBeCloseTo(0.6)
  })

  it('clamps to 0 when TC is less than FC (measurement noise)', () => {
    expect(combinedChlorinePpm(2.2, 2.0)).toBe(0)
  })
})
