import { addTestSession } from '../db/repositories/testSessionRepo'
import { addHighUseDayLog } from '../db/repositories/highUseDayRepo'
import { round2 } from '../utils/format'
import type { AppSettings } from '../types/settings'
import type { TestReading } from '../types/testEntry'

function snapToStep(value: number, step: number): number {
  return round2(Math.round(value / step) * step)
}

function noise(spread: number): number {
  return (Math.random() * 2 - 1) * spread
}

// Generates `days` of realistic-looking test sessions ending today, with FC
// trending downward (the most visually useful case for the predicted-trend
// line) and the other parameters drifting gently around a normal midpoint.
export async function generateSampleTestHistory(settings: AppSettings, days = 21): Promise<void> {
  const visible = settings.visibleTests
  const dropFactors = settings.dropFactors

  for (let i = days - 1; i >= 0; i--) {
    const progress = 1 - i / (days - 1)
    const date = new Date()
    date.setDate(date.getDate() - i)
    date.setHours(10 + Math.floor(Math.random() * 6), Math.floor(Math.random() * 60), 0, 0)

    const readings: TestReading[] = []
    const highUseDayExpected = Math.random() < 0.15

    if (visible.FC || visible.TC) {
      const fcPpm = Math.max(0, round2(3.6 - progress * 1.8 + noise(0.3)))
      const fcDrops = Math.max(0, Math.round(fcPpm / dropFactors.FC))
      if (visible.FC) {
        readings.push({
          parameter: 'FC',
          method: 'dropCount',
          rawInput: fcDrops,
          computedPpm: round2(fcDrops * dropFactors.FC),
        })
      }
      if (visible.TC) {
        const ccPpm = Math.max(0, round2(0.15 + noise(0.15)))
        const tcDrops = fcDrops + Math.max(0, Math.round(ccPpm / dropFactors.TC))
        readings.push({
          parameter: 'TC',
          method: 'dropCount',
          rawInput: tcDrops,
          computedPpm: round2(tcDrops * dropFactors.TC),
        })
      }
    }

    if (visible.TA) {
      const taPpm = Math.max(0, round2(100 + noise(15)))
      const taDrops = Math.max(0, Math.round(taPpm / dropFactors.TA))
      readings.push({
        parameter: 'TA',
        method: 'dropCount',
        rawInput: taDrops,
        computedPpm: round2(taDrops * dropFactors.TA),
      })
    }

    if (visible.CH) {
      const chPpm = Math.max(0, round2(275 + noise(35)))
      const chDrops = Math.max(0, Math.round(chPpm / dropFactors.CH))
      readings.push({
        parameter: 'CH',
        method: 'dropCount',
        rawInput: chDrops,
        computedPpm: round2(chDrops * dropFactors.CH),
      })
    }

    if (visible.pH) {
      const phValue = Math.min(8.2, Math.max(6.8, snapToStep(7.4 + noise(0.25), 0.2)))
      readings.push({ parameter: 'pH', method: 'direct', rawInput: phValue, computedPpm: phValue })
    }

    if (visible.CYA) {
      const cyaValue = Math.max(0, round2(40 + noise(8)))
      readings.push({ parameter: 'CYA', method: 'direct', rawInput: cyaValue, computedPpm: cyaValue })
    }

    await addTestSession({ timestamp: date.getTime(), readings, highUseDayExpected })

    if (highUseDayExpected) {
      await addHighUseDayLog({
        date: date.toISOString().slice(0, 10),
        highUseDayExpected: true,
        source: 'testSession',
      })
    }
  }
}
