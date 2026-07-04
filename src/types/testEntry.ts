export type TestParameterKey = 'FC' | 'TC' | 'TA' | 'CH' | 'pH' | 'CYA' | 'Clarity'
export type DropCountParameterKey = 'FC' | 'TC' | 'TA' | 'CH'

export interface TestReading {
  parameter: TestParameterKey
  method: 'dropCount' | 'direct'
  rawInput: number
  computedPpm: number
}

export interface TestSession {
  id?: number
  timestamp: number
  readings: TestReading[]
  acidDemandDrops?: number
  baseDemandDrops?: number
  highUseDayExpected?: boolean
  notes?: string
}

export interface HighUseDayLog {
  id?: number
  date: string
  highUseDayExpected: boolean
  source: 'standalone' | 'testSession'
  linkedSessionId?: number
  notes?: string
}
