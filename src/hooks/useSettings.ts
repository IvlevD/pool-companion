import { useLiveQuery } from 'dexie-react-hooks'
import { getSettings, updateSettings } from '../db/repositories/settingsRepo'
import type { AppSettings } from '../types/settings'

export function useSettings() {
  const settings = useLiveQuery(() => getSettings(), [])

  return {
    settings,
    updateSettings: (patch: Partial<AppSettings>) => updateSettings(patch),
  }
}
