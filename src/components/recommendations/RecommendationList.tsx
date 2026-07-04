import { RecommendationCard } from './RecommendationCard'
import type { Recommendation } from '../../calculations/dosing'

interface RecommendationListProps {
  recommendations: Recommendation[]
  addedParameters: Set<string>
  onAdd: (recommendation: Recommendation) => void
}

export function RecommendationList({ recommendations, addedParameters, onAdd }: RecommendationListProps) {
  if (recommendations.length === 0) {
    return <p className="text-sm text-ink-secondary">Everything is within your target ranges.</p>
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec) => (
        <RecommendationCard
          key={rec.parameter}
          recommendation={rec}
          added={addedParameters.has(rec.parameter)}
          onAdd={() => onAdd(rec)}
        />
      ))}
    </div>
  )
}
