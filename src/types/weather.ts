export interface GeocodeResult {
  name: string
  lat: number
  lon: number
  country?: string
  admin1?: string
}

export interface DailyForecast {
  date: string
  tempMaxF: number
  tempMinF: number
  uvIndexMax: number
  precipitationProbabilityMax: number
}

export interface WeatherCacheEntry {
  key: string
  fetchedAt: number
  lat: number
  lon: number
  daily: DailyForecast[]
}
