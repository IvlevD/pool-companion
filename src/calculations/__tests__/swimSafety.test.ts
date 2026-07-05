import { describe, it, expect } from 'vitest'
import { getSwimSafety } from '../swimSafety'
import type { TestSession, TestReading } from '../../types/testEntry'

function session(readings: Pick<TestReading, 'parameter' | 'computedPpm'>[]): TestSession {
  return {
    timestamp: Date.now(),
    readings: readings.map((r) => ({ ...r, method: 'direct', rawInput: r.computedPpm })),
  }
}

describe('getSwimSafety', () => {
  it('is unknown with no session', () => {
    expect(getSwimSafety(undefined).status).toBe('unknown')
  })

  it('is unknown with no FC or pH logged', () => {
    const result = getSwimSafety(session([{ parameter: 'CYA', computedPpm: 40 }]))
    expect(result.status).toBe('unknown')
  })

  it('is safe with healthy FC and pH', () => {
    const result = getSwimSafety(session([
      { parameter: 'FC', computedPpm: 2 },
      { parameter: 'pH', computedPpm: 7.4 },
    ]))
    expect(result.status).toBe('safe')
    expect(result.reasons).toHaveLength(0)
  })

  it('is unsafe when FC is too low', () => {
    const result = getSwimSafety(session([
      { parameter: 'FC', computedPpm: 0.4 },
      { parameter: 'pH', computedPpm: 7.4 },
    ]))
    expect(result.status).toBe('unsafe')
    expect(result.reasons[0]).toMatch(/too low/)
  })

  it('is unsafe when FC is very high', () => {
    const result = getSwimSafety(session([
      { parameter: 'FC', computedPpm: 12 },
      { parameter: 'pH', computedPpm: 7.4 },
    ]))
    expect(result.status).toBe('unsafe')
    expect(result.reasons[0]).toMatch(/very high/)
  })

  it('is unsafe when pH is out of range', () => {
    const result = getSwimSafety(session([
      { parameter: 'FC', computedPpm: 2 },
      { parameter: 'pH', computedPpm: 8.4 },
    ]))
    expect(result.status).toBe('unsafe')
    expect(result.reasons[0]).toMatch(/pH is too high/)
  })

  it('is unsafe when combined chlorine is elevated', () => {
    const result = getSwimSafety(session([
      { parameter: 'FC', computedPpm: 2 },
      { parameter: 'TC', computedPpm: 3 },
      { parameter: 'pH', computedPpm: 7.4 },
    ]))
    expect(result.status).toBe('unsafe')
    expect(result.reasons[0]).toMatch(/Combined chlorine/)
  })
})
