import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Stepper } from '../ui/Stepper'
import { DropCountInput } from './DropCountInput'
import { PHStepper } from './PHStepper'
import { HighUseDayToggle } from './HighUseDayToggle'
import { HighUseDayQuickLog } from './HighUseDayQuickLog'
import { useSettings } from '../../hooks/useSettings'
import { addTestSession } from '../../db/repositories/testSessionRepo'
import { addHighUseDayLog } from '../../db/repositories/highUseDayRepo'
import { dropsToPpm } from '../../calculations/dropConversion'
import { toLocalDateString, toLocalTimeString } from '../../utils/date'
import type { DropCountParameterKey, TestReading } from '../../types/testEntry'

const DROP_PARAMS: DropCountParameterKey[] = ['FC', 'TC', 'TA', 'CH']

export function TestEntryForm() {
  const { settings } = useSettings()
  const [entryDate, setEntryDate] = useState(() => toLocalDateString(new Date()))
  const [entryTime, setEntryTime] = useState(() => toLocalTimeString(new Date()))
  const [drops, setDrops] = useState<Record<DropCountParameterKey, number>>({
    FC: 0,
    TC: 0,
    TA: 0,
    CH: 0,
  })
  const [ph, setPh] = useState(7.4)
  const [clarity, setClarity] = useState(10)
  const [cya, setCya] = useState(0)
  const [acidDemandDrops, setAcidDemandDrops] = useState(0)
  const [baseDemandDrops, setBaseDemandDrops] = useState(0)
  const [highUseDayExpected, setHighUseDayExpected] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!settings) return null

  const visible = settings.visibleTests

  async function handleSubmit() {
    const readings: TestReading[] = []

    for (const param of DROP_PARAMS) {
      if (!visible[param] || drops[param] === 0) continue
      readings.push({
        parameter: param,
        method: 'dropCount',
        rawInput: drops[param],
        computedPpm: dropsToPpm(param, drops[param], settings!.dropFactors),
      })
    }
    if (visible.pH) {
      readings.push({ parameter: 'pH', method: 'direct', rawInput: ph, computedPpm: ph })
    }
    if (visible.Clarity) {
      readings.push({ parameter: 'Clarity', method: 'direct', rawInput: clarity, computedPpm: clarity })
    }
    if (visible.CYA && cya > 0) {
      readings.push({ parameter: 'CYA', method: 'direct', rawInput: cya, computedPpm: cya })
    }

    const parsedTimestamp = new Date(`${entryDate}T${entryTime}`).getTime()
    const timestamp = Number.isNaN(parsedTimestamp) ? Date.now() : parsedTimestamp

    await addTestSession({
      timestamp,
      readings,
      acidDemandDrops: acidDemandDrops || undefined,
      baseDemandDrops: baseDemandDrops || undefined,
      highUseDayExpected,
    })

    if (highUseDayExpected) {
      await addHighUseDayLog({
        date: entryDate,
        highUseDayExpected: true,
        source: 'testSession',
      })
    }

    setEntryDate(toLocalDateString(new Date()))
    setEntryTime(toLocalTimeString(new Date()))
    setDrops({ FC: 0, TC: 0, TA: 0, CH: 0 })
    setAcidDemandDrops(0)
    setBaseDemandDrops(0)
    setHighUseDayExpected(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <Card className="space-y-1 divide-y divide-border-hairline">
      <h2 className="text-lg font-semibold text-ink-primary">Water Sample Test Data</h2>

      <div className="flex items-center gap-3 py-2">
        <div className="flex-1">
          <label htmlFor="entry-date" className="mb-1 block text-xs text-ink-muted">
            Date
          </label>
          <input
            id="entry-date"
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="w-full rounded-md border border-border-hairline bg-transparent px-2 py-1.5 text-ink-primary"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="entry-time" className="mb-1 block text-xs text-ink-muted">
            Time
          </label>
          <input
            id="entry-time"
            type="time"
            value={entryTime}
            onChange={(e) => setEntryTime(e.target.value)}
            className="w-full rounded-md border border-border-hairline bg-transparent px-2 py-1.5 text-ink-primary"
          />
        </div>
      </div>

      {DROP_PARAMS.filter((p) => visible[p]).map((param) => (
        <DropCountInput
          key={param}
          parameter={param}
          drops={drops[param]}
          onChange={(v) => setDrops((prev) => ({ ...prev, [param]: v }))}
          dropFactors={settings.dropFactors}
        />
      ))}

      {visible.pH && <PHStepper value={ph} onChange={setPh} />}

      {visible.Clarity && (
        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm font-medium text-ink-primary">Water Clarity</p>
            <p className="text-xs text-ink-muted">0 = cloudy, 10 = crystal clear</p>
          </div>
          <Stepper value={clarity} onChange={setClarity} min={0} max={10} />
        </div>
      )}

      {visible.CYA && (
        <div className="flex items-center justify-between gap-4 py-2">
          <label htmlFor="cya-input" className="text-sm font-medium text-ink-primary">
            Cyanuric Acid (CYA)
          </label>
          <input
            id="cya-input"
            type="number"
            inputMode="numeric"
            min={0}
            max={300}
            value={cya || ''}
            onChange={(e) => setCya(Number(e.target.value) || 0)}
            placeholder="ppm"
            className="w-20 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
          />
        </div>
      )}

      {settings.demandTestsVisible.acid && (
        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm font-medium text-ink-primary">Acid Demand (drops)</p>
            <p className="text-xs text-ink-muted">Optional — feeds dosing recommendation</p>
          </div>
          <Stepper value={acidDemandDrops} onChange={setAcidDemandDrops} min={0} max={30} />
        </div>
      )}

      {settings.demandTestsVisible.base && (
        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm font-medium text-ink-primary">Base Demand (drops)</p>
            <p className="text-xs text-ink-muted">Optional — feeds dosing recommendation</p>
          </div>
          <Stepper value={baseDemandDrops} onChange={setBaseDemandDrops} min={0} max={30} />
        </div>
      )}

      <div className="py-2">
        <HighUseDayToggle checked={highUseDayExpected} onChange={setHighUseDayExpected} />
      </div>

      <div className="py-2">
        <HighUseDayQuickLog />
      </div>

      <div className="flex items-center gap-3 pt-4">
        <Button onClick={handleSubmit}>Save test</Button>
        {saved && <span className="text-sm text-status-good">Saved</span>}
      </div>
    </Card>
  )
}
