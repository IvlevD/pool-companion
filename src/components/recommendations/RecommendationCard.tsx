import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import type { Recommendation } from '../../calculations/dosing'

interface RecommendationCardProps {
  recommendation: Recommendation
  added: boolean
  onAdd: () => void
}

export function RecommendationCard({ recommendation, added, onAdd }: RecommendationCardProps) {
  return (
    <Card className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm text-ink-primary">{recommendation.text}</p>
        {recommendation.confidence === 'assumption' && (
          <div className="mt-2">
            <Badge tone="warning">estimate — verify</Badge>
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-2">
        {recommendation.amount !== undefined && (
          <p className="whitespace-nowrap text-lg font-semibold text-ink-primary">
            {recommendation.amount} {recommendation.unit}
          </p>
        )}
        <Button variant={added ? 'secondary' : 'primary'} onClick={onAdd} disabled={added}>
          {added ? 'Added ✓' : 'Added'}
        </Button>
      </div>
    </Card>
  )
}
