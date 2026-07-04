import { useState } from 'react'
import { Button } from '../ui/Button'
import { addHighUseDayLog } from '../../db/repositories/highUseDayRepo'
import { todayIsoDate } from '../../utils/date'

export function HighUseDayQuickLog() {
  const [logged, setLogged] = useState(false)

  async function handleClick() {
    await addHighUseDayLog({
      date: todayIsoDate(),
      highUseDayExpected: true,
      source: 'standalone',
    })
    setLogged(true)
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-dashed border-border-hairline p-3">
      <div>
        <p className="text-sm font-medium text-ink-primary">Expecting heavy pool use today?</p>
        <p className="text-xs text-ink-muted">
          Log it without a full water test — it still feeds the forecast.
        </p>
      </div>
      <Button variant="secondary" onClick={handleClick} disabled={logged}>
        {logged ? 'Logged' : 'Log high use day'}
      </Button>
    </div>
  )
}
