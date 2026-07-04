import { useState } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { useSettings } from '../../hooks/useSettings'
import { generateSampleTestHistory } from '../../dev/generateSampleData'
import { clearAllTestSessions } from '../../db/repositories/testSessionRepo'
import { clearAllHighUseDayLogs } from '../../db/repositories/highUseDayRepo'
import { clearAllChemicalAdditions } from '../../db/repositories/chemicalAdditionRepo'

export function SampleDataPanel() {
  const { settings } = useSettings()
  const [genStatus, setGenStatus] = useState<'idle' | 'working' | 'done'>('idle')
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [clearStatus, setClearStatus] = useState<'idle' | 'working' | 'done'>('idle')

  if (!settings) return null

  async function handleGenerate() {
    setGenStatus('working')
    await generateSampleTestHistory(settings!)
    setGenStatus('done')
  }

  async function handleClear() {
    if (!confirmingClear) {
      setConfirmingClear(true)
      return
    }
    setClearStatus('working')
    await Promise.all([clearAllTestSessions(), clearAllHighUseDayLogs(), clearAllChemicalAdditions()])
    setClearStatus('done')
    setConfirmingClear(false)
    setGenStatus('idle')
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="pb-1 text-sm font-semibold text-ink-primary">Sample data</h3>
        <p className="pb-3 text-xs text-ink-muted">
          Adds 3 weeks of randomized, normal-range test history ending today — useful for
          previewing trend charts and predictions before you have real data logged.
        </p>
        <Button variant="secondary" onClick={handleGenerate} disabled={genStatus === 'working'}>
          {genStatus === 'working'
            ? 'Generating…'
            : genStatus === 'done'
              ? 'Added — go check Trends'
              : 'Generate 3 weeks of sample data'}
        </Button>
      </div>

      <div className="border-t border-border-hairline pt-4">
        <h3 className="pb-1 text-sm font-semibold text-ink-primary">Clear test history</h3>
        <p className="pb-3 text-xs text-ink-muted">
          Deletes all logged test sessions, high-use-day flags, and addition markers — including
          both real entries and generated sample data. This can't be undone.
        </p>
        <Button
          variant={confirmingClear ? 'primary' : 'secondary'}
          onClick={handleClear}
          disabled={clearStatus === 'working'}
        >
          {clearStatus === 'working'
            ? 'Clearing…'
            : confirmingClear
              ? 'Click again to confirm'
              : 'Clear all test history'}
        </Button>
      </div>
    </Card>
  )
}
