import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useSettings } from '../hooks/useSettings'
import { getLatestTestSession } from '../db/repositories/testSessionRepo'
import { getAllInventoryItems } from '../db/repositories/inventoryRepo'
import { addChemicalAddition, getAllChemicalAdditions } from '../db/repositories/chemicalAdditionRepo'
import { RecommendationList } from '../components/recommendations/RecommendationList'
import { getRecommendations, type Recommendation } from '../calculations/dosing'
import type { ChemicalInventoryItem } from '../types/inventory'
import type { ChemicalAddition } from '../types/chemicalAddition'
import { format } from 'date-fns'

const NO_INVENTORY: ChemicalInventoryItem[] = []
const NO_ADDITIONS: ChemicalAddition[] = []

export function RecommendationsPage() {
  const { settings } = useSettings()
  const latestSession = useLiveQuery(() => getLatestTestSession(), [])
  const inventory = useLiveQuery(() => getAllInventoryItems(), []) ?? NO_INVENTORY
  const additions = useLiveQuery(() => getAllChemicalAdditions(), []) ?? NO_ADDITIONS

  const addedParameters = useMemo(() => {
    if (!latestSession) return new Set<string>()
    return new Set(
      additions.filter((a) => a.sessionTimestamp === latestSession.timestamp).map((a) => a.parameter),
    )
  }, [additions, latestSession])

  if (!settings) return null

  if (!latestSession) {
    return <p className="text-sm text-ink-secondary">Log a test to get recommendations.</p>
  }

  const recommendations = getRecommendations(latestSession, settings, inventory)

  async function handleAdd(recommendation: Recommendation) {
    await addChemicalAddition({
      sessionTimestamp: latestSession!.timestamp,
      parameter: recommendation.parameter,
      amount: recommendation.amount,
      unit: recommendation.unit,
      text: recommendation.text,
    })
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-ink-muted">
        Based on your test from {format(new Date(latestSession.timestamp), 'MMM d, h:mm a')}
      </p>
      <RecommendationList
        recommendations={recommendations}
        addedParameters={addedParameters}
        onAdd={handleAdd}
      />
    </div>
  )
}
