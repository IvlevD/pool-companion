import type { TestSession } from '../types/testEntry'
import { round2 } from '../utils/format'
import { MIN_SAFE_FC_PPM, MAX_SAFE_FC_PPM, MIN_SAFE_PH, MAX_SAFE_PH, MAX_SAFE_CC_PPM } from './constants'

export interface SwimSafety {
  status: 'safe' | 'unsafe' | 'unknown'
  reasons: string[]
}

export function getSwimSafety(session: TestSession | undefined): SwimSafety {
  if (!session) {
    return { status: 'unknown', reasons: ['Log a test to check swim safety.'] }
  }

  const readings = Object.fromEntries(session.readings.map((r) => [r.parameter, r.computedPpm]))
  const fc = readings.FC
  const tc = readings.TC
  const ph = readings.pH

  if (fc === undefined && ph === undefined) {
    return { status: 'unknown', reasons: ['Log a Free Chlorine and pH reading to check swim safety.'] }
  }

  const reasons: string[] = []

  if (fc !== undefined) {
    if (fc < MIN_SAFE_FC_PPM) {
      reasons.push(`Free chlorine is too low (${fc} ppm) to reliably sanitize the water.`)
    } else if (fc > MAX_SAFE_FC_PPM) {
      reasons.push(`Free chlorine is very high (${fc} ppm) — can irritate skin and eyes.`)
    }
  }

  if (ph !== undefined) {
    if (ph < MIN_SAFE_PH) {
      reasons.push(`pH is too low (${ph}) — can irritate skin/eyes and corrode equipment.`)
    } else if (ph > MAX_SAFE_PH) {
      reasons.push(`pH is too high (${ph}) — can irritate skin/eyes and weaken chlorine's effect.`)
    }
  }

  if (fc !== undefined && tc !== undefined) {
    const cc = round2(Math.max(0, tc - fc))
    if (cc > MAX_SAFE_CC_PPM) {
      reasons.push(`Combined chlorine is elevated (${cc} ppm) — consider shocking the pool.`)
    }
  }

  return { status: reasons.length === 0 ? 'safe' : 'unsafe', reasons }
}
