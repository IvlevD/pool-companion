import type { DropCountParameterKey } from '../types/testEntry'
import type { AppSettings } from '../types/settings'
import { round2 } from '../utils/format'

export function dropsToPpm(
  parameter: DropCountParameterKey,
  drops: number,
  factors: AppSettings['dropFactors'],
): number {
  return round2(drops * factors[parameter])
}

export function combinedChlorinePpm(fcPpm: number, tcPpm: number): number {
  return round2(Math.max(tcPpm - fcPpm, 0))
}
