import { db } from '../db'
import type { HighUseDayLog } from '../../types/testEntry'

export function addHighUseDayLog(log: Omit<HighUseDayLog, 'id'>) {
  return db.highUseDayLogs.add(log as HighUseDayLog)
}

export function getAllHighUseDayLogs(): Promise<HighUseDayLog[]> {
  return db.highUseDayLogs.orderBy('date').toArray()
}

export function getHighUseDayLogByDate(date: string): Promise<HighUseDayLog | undefined> {
  return db.highUseDayLogs.where('date').equals(date).first()
}

export function clearAllHighUseDayLogs(): Promise<void> {
  return db.highUseDayLogs.clear()
}
