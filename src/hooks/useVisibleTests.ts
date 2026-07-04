import { useSettings } from './useSettings'
import type { TestParameterKey } from '../types/testEntry'

const ALL_PARAMETERS: TestParameterKey[] = ['FC', 'TC', 'TA', 'CH', 'pH', 'CYA']

export function useVisibleTests(): TestParameterKey[] {
  const { settings } = useSettings()
  if (!settings) return []
  return ALL_PARAMETERS.filter((key) => settings.visibleTests[key])
}
