import { db } from '../db'
import type { WeatherCacheEntry } from '../../types/weather'

export function getWeatherCacheEntry(key: string): Promise<WeatherCacheEntry | undefined> {
  return db.weatherCache.get(key)
}

export function putWeatherCacheEntry(entry: WeatherCacheEntry): Promise<string> {
  return db.weatherCache.put(entry)
}
