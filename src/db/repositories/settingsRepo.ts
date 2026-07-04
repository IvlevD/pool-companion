import { db } from '../db'
import type { AppSettings } from '../../types/settings'

export function getSettings(): Promise<AppSettings | undefined> {
  return db.settings.get(1)
}

export function updateSettings(patch: Partial<AppSettings>): Promise<number> {
  return db.settings.update(1, patch)
}
