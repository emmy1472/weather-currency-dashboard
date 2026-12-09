export interface Place {
  id: number
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
  timezone: string
}

export interface Forecast {
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
    is_day: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: number[]
  }
}

export interface Rates {
  base: string
  updated: string
  rates: Record<string, number>
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json() as Promise<T>
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en`
  const data = await getJson<{ results?: Place[] }>(url)
  return data.results ?? []
}

export async function getForecast(place: Place): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: place.timezone || 'auto',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '7',
  })
  return getJson<Forecast>(`https://api.open-meteo.com/v1/forecast?${params}`)
}

export async function getRates(base: string): Promise<Rates> {
  const data = await getJson<{ result: string; base_code: string; time_last_update_utc: string; rates: Record<string, number> }>(
    `https://open.er-api.com/v6/latest/${base}`,
  )
  if (data.result !== 'success') throw new Error('Exchange rates are unavailable right now')
  return { base: data.base_code, updated: data.time_last_update_utc, rates: data.rates }
}

/** WMO weather codes → label + emoji. */
export function describeWeather(code: number, isDay = true): { label: string; icon: string } {
  if (code === 0) return { label: 'Clear sky', icon: isDay ? '☀️' : '🌙' }
  if (code <= 2) return { label: 'Partly cloudy', icon: isDay ? '⛅' : '☁️' }
  if (code === 3) return { label: 'Overcast', icon: '☁️' }
  if (code <= 48) return { label: 'Fog', icon: '🌫️' }
  if (code <= 57) return { label: 'Drizzle', icon: '🌦️' }
  if (code <= 67) return { label: 'Rain', icon: '🌧️' }
  if (code <= 77) return { label: 'Snow', icon: '❄️' }
  if (code <= 82) return { label: 'Rain showers', icon: '🌦️' }
  if (code <= 86) return { label: 'Snow showers', icon: '🌨️' }
  return { label: 'Thunderstorm', icon: '⛈️' }
}
