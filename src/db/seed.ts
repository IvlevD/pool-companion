import { db } from './db'
import type { AppSettings } from '../types/settings'
import {
  DEFAULT_DROP_FACTORS,
  DEFAULT_TARGET_RANGES,
  DEFAULT_ACID_DEMAND_OZ_PER_DROP_PER_10K_GAL,
  DEFAULT_BASE_DEMAND_OZ_PER_DROP_PER_10K_GAL,
} from '../calculations/constants'

const DEFAULT_SETTINGS: AppSettings = {
  id: 1,
  pool: { volumeGallons: 15000, type: 'chlorine' },
  location: { manualOverride: false },
  equipment: { hasHeater: false },
  targetRanges: DEFAULT_TARGET_RANGES,
  dropFactors: DEFAULT_DROP_FACTORS,
  demandFactors: {
    acidDemandOzMuriaticPerDropPer10kGal: DEFAULT_ACID_DEMAND_OZ_PER_DROP_PER_10K_GAL,
    baseDemandOzSodaAshPerDropPer10kGal: DEFAULT_BASE_DEMAND_OZ_PER_DROP_PER_10K_GAL,
  },
  visibleTests: { FC: true, TC: true, TA: true, CH: true, pH: true, CYA: true, Clarity: true },
  demandTestsVisible: { acid: true, base: true },
  theme: 'dark',
}

export async function seedSettings(): Promise<void> {
  const existing = await db.settings.get(1)
  if (!existing) {
    await db.settings.add(DEFAULT_SETTINGS)
    return
  }

  // backfill fields added after a settings row was first created
  if (!existing.demandTestsVisible) {
    await db.settings.update(1, { demandTestsVisible: DEFAULT_SETTINGS.demandTestsVisible })
  }
  if (existing.visibleTests.Clarity === undefined) {
    await db.settings.update(1, {
      visibleTests: { ...existing.visibleTests, Clarity: true },
      targetRanges: { ...existing.targetRanges, Clarity: DEFAULT_TARGET_RANGES.Clarity },
    })
  }
}
