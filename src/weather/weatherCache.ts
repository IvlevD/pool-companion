import { getWeatherCacheEntry, putWeatherCacheEntry } from '../db/repositories/weatherCacheRepo'
import { getForecast } from './openMeteoClient'
import type { DailyForecast } from '../types/weather'

const TTL_MS = 3 * 60 * 60 * 1000 // 3 hours

function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

export async function getCachedForecast(
  lat: number,
  lon: number,
  { forceRefresh = false }: { forceRefresh?: boolean } = {},
): Promise<DailyForecast[]> {
  const key = cacheKey(lat, lon)

  if (!forceRefresh) {
    const cached = await getWeatherCacheEntry(key)
    if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
      return cached.daily
    }
  }

  const daily = await getForecast(lat, lon)
  await putWeatherCacheEntry({ key, fetchedAt: Date.now(), lat, lon, daily })
  return daily
}
