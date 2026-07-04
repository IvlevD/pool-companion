import type { DropCountParameterKey, TestParameterKey } from './testEntry'

export interface TargetRange {
  min: number
  max: number
}

export type PoolType = 'chlorine' | 'saltwater' | 'other'

export interface AppSettings {
  id: 1
  pool: {
    volumeGallons: number
    type: PoolType
  }
  location: {
    label?: string
    lat?: number
    lon?: number
    manualOverride: boolean
  }
  equipment: {
    pumpType?: string
    pumpScheduleHoursPerDay?: number
    hasHeater: boolean
    heaterTargetTempF?: number
  }
  targetRanges: Record<TestParameterKey, TargetRange>
  dropFactors: Record<DropCountParameterKey, number>
  demandFactors: {
    acidDemandOzMuriaticPerDropPer10kGal: number
    baseDemandOzSodaAshPerDropPer10kGal: number
  }
  visibleTests: Record<TestParameterKey, boolean>
  demandTestsVisible: { acid: boolean; base: boolean }
  theme: 'dark' | 'light' | 'system'
}
