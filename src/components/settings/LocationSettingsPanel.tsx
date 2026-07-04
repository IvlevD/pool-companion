import { useState } from 'react'
import { Card } from '../ui/Card'
import { TextField } from '../ui/TextField'
import { NumberField } from '../ui/NumberField'
import { Toggle } from '../ui/Toggle'
import { Button } from '../ui/Button'
import { useSettings } from '../../hooks/useSettings'
import { geocode } from '../../weather/openMeteoClient'
import type { GeocodeResult } from '../../types/weather'

export function LocationSettingsPanel() {
  const { settings, updateSettings } = useSettings()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodeResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [worldwide, setWorldwide] = useState(false)

  if (!settings) return null

  const { location } = settings

  async function handleSearch() {
    if (!query.trim()) return
    setSearching(true)
    setSearchError(null)
    setResults([])
    try {
      const found = await geocode(query, worldwide ? undefined : { countryCode: 'US' })
      setResults(found)
      if (found.length === 0) {
        setSearchError(`No matches for "${query}"`)
      }
    } catch (err) {
      console.error('Location search failed:', err)
      setSearchError(err instanceof Error ? `Search failed — ${err.message}` : 'Search failed — try again')
    } finally {
      setSearching(false)
    }
  }

  async function handlePick(result: GeocodeResult) {
    await updateSettings({
      location: { label: result.name, lat: result.lat, lon: result.lon, manualOverride: false },
    })
    setResults([])
    setQuery('')
  }

  return (
    <Card className="divide-y divide-border-hairline">
      <h3 className="pb-2 text-sm font-semibold text-ink-primary">Location</h3>
      <p className="pb-2 text-xs text-ink-muted">
        Used to fetch a local weather forecast for water chemistry predictions.
      </p>

      {location.label && (
        <p className="py-2 text-sm text-ink-primary">
          Current: <span className="text-ink-secondary">{location.label}</span>
        </p>
      )}

      <div className="flex items-center gap-2 py-2">
        <input
          type="text"
          aria-label="Search for a location"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search city, state"
          className="min-w-0 flex-1 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-ink-primary"
        />
        <Button variant="secondary" onClick={handleSearch} disabled={searching}>
          {searching ? 'Searching…' : 'Search'}
        </Button>
      </div>

      <div className="py-1">
        <Toggle
          id="search-worldwide"
          checked={worldwide}
          onChange={setWorldwide}
          label="Search worldwide (default: United States)"
        />
      </div>

      {searchError && <p className="py-1 text-xs text-status-critical">{searchError}</p>}

      {results.length > 0 && (
        <ul className="divide-y divide-border-hairline">
          {results.map((r) => (
            <li key={`${r.lat},${r.lon}`}>
              <button
                type="button"
                onClick={() => handlePick(r)}
                className="w-full py-2 text-left text-sm text-ink-primary hover:text-series-1"
              >
                {r.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="py-2">
        <Toggle
          id="manual-location"
          checked={location.manualOverride}
          onChange={(v) => updateSettings({ location: { ...location, manualOverride: v } })}
          label="Set coordinates manually"
        />
      </div>
      {location.manualOverride && (
        <>
          <NumberField
            label="Latitude"
            value={location.lat}
            onChange={(v) => updateSettings({ location: { ...location, lat: v } })}
            step={0.0001}
          />
          <NumberField
            label="Longitude"
            value={location.lon}
            onChange={(v) => updateSettings({ location: { ...location, lon: v } })}
            step={0.0001}
          />
          <TextField
            label="Label"
            value={location.label ?? ''}
            onChange={(v) => updateSettings({ location: { ...location, label: v } })}
            placeholder="City, State"
          />
        </>
      )}
    </Card>
  )
}
