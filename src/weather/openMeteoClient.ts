import type { DailyForecast, GeocodeResult } from '../types/weather'

interface GeocodingApiResult {
  results?: {
    name: string
    latitude: number
    longitude: number
    country?: string
    admin1?: string
  }[]
}

export async function geocode(query: string, options?: { countryCode?: string }): Promise<GeocodeResult[]> {
  if (!query.trim()) return []
  const countryParam = options?.countryCode ? `&countryCode=${options.countryCode}` : ''
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5${countryParam}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Geocoding request failed: ${res.status}`)
  const data: GeocodingApiResult = await res.json()
  return (data.results ?? []).map((r) => ({
    name: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
    lat: r.latitude,
    lon: r.longitude,
    country: r.country,
    admin1: r.admin1,
  }))
}

interface ForecastApiResponse {
  daily: {
    time: string[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    uv_index_max: number[]
    precipitation_probability_max: number[]
  }
}

export async function getForecast(lat: number, lon: number): Promise<DailyForecast[]> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&daily=temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max` +
    `&temperature_unit=fahrenheit&timezone=auto&forecast_days=7`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Forecast request failed: ${res.status}`)
  const data: ForecastApiResponse = await res.json()

  return data.daily.time.map((date, i) => ({
    date,
    tempMaxF: data.daily.temperature_2m_max[i],
    tempMinF: data.daily.temperature_2m_min[i],
    uvIndexMax: data.daily.uv_index_max[i],
    precipitationProbabilityMax: data.daily.precipitation_probability_max[i],
  }))
}
