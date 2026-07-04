import Dexie, { type EntityTable } from 'dexie'
import type { TestSession, HighUseDayLog } from '../types/testEntry'
import type { AppSettings } from '../types/settings'
import type { ChemicalInventoryItem } from '../types/inventory'
import type { WeatherCacheEntry } from '../types/weather'
import type { ChemicalAddition } from '../types/chemicalAddition'

export class PoolCompanionDB extends Dexie {
  testSessions!: EntityTable<TestSession, 'id'>
  highUseDayLogs!: EntityTable<HighUseDayLog, 'id'>
  settings!: EntityTable<AppSettings, 'id'>
  inventory!: EntityTable<ChemicalInventoryItem, 'id'>
  weatherCache!: EntityTable<WeatherCacheEntry, 'key'>
  chemicalAdditions!: EntityTable<ChemicalAddition, 'id'>

  constructor() {
    super('pool-companion')
    this.version(1).stores({
      testSessions: '++id, timestamp',
      highUseDayLogs: '++id, date',
      settings: 'id',
      inventory: '++id, name',
      weatherCache: 'key, fetchedAt',
    })
    this.version(2).stores({
      chemicalAdditions: '++id, sessionTimestamp',
    })
  }
}

export const db = new PoolCompanionDB()
