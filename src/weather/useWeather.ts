import { useEffect, useState } from 'react'
import { useSettings } from '../hooks/useSettings'
import { geocode } from './openMeteoClient'
import { getCachedForecast } from './weatherCache'
import type { DailyForecast } from '../types/weather'

interface WeatherState {
  forecast: DailyForecast[]
  loading: boolean
  error: string | null
}

export function useWeather() {
  const { settings, updateSettings } = useSettings()
  const [state, setState] = useState<WeatherState>({ forecast: [], loading: false, error: null })
  const [refreshToken, setRefreshToken] = useState(0)

  const location = settings?.location

  useEffect(() => {
    if (!settings || !location) return

    let cancelled = false

    async function resolveAndFetch() {
      setState((s) => ({ ...s, loading: true, error: null }))
      try {
        let lat = location!.lat
        let lon = location!.lon

        if ((lat === undefined || lon === undefined) && location!.label) {
          const results = await geocode(location!.label)
          if (results.length === 0) throw new Error('Location not found')
          lat = results[0].lat
          lon = results[0].lon
          if (!cancelled) {
            await updateSettings({ location: { ...location!, lat, lon } })
          }
        }

        if (lat === undefined || lon === undefined) {
          if (!cancelled) setState({ forecast: [], loading: false, error: null })
          return
        }

        const forecast = await getCachedForecast(lat, lon, { forceRefresh: refreshToken > 0 })
        if (!cancelled) setState({ forecast, loading: false, error: null })
      } catch (err) {
        if (!cancelled) {
          setState({ forecast: [], loading: false, error: (err as Error).message })
        }
      }
    }

    resolveAndFetch()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.lat, location?.lon, location?.label, refreshToken])

  return {
    ...state,
    refresh: () => setRefreshToken((n) => n + 1),
  }
}
