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

export type Sky = 'clear' | 'clear-night' | 'partly' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm'

/** WMO weather codes → label + icon key. */
export function describeWeather(code: number, isDay = true): { label: string; sky: Sky } {
  if (code === 0) return { label: 'Clear sky', sky: isDay ? 'clear' : 'clear-night' }
  if (code <= 2) return { label: 'Partly cloudy', sky: 'partly' }
  if (code === 3) return { label: 'Overcast', sky: 'cloud' }
  if (code <= 48) return { label: 'Fog', sky: 'fog' }
  if (code <= 57) return { label: 'Drizzle', sky: 'drizzle' }
  if (code <= 67) return { label: 'Rain', sky: 'rain' }
  if (code <= 77) return { label: 'Snow', sky: 'snow' }
  if (code <= 82) return { label: 'Rain showers', sky: 'rain' }
  if (code <= 86) return { label: 'Snow showers', sky: 'snow' }
  return { label: 'Thunderstorm', sky: 'storm' }
}

/** Background gradient + whether the sky is light enough to need dark text. */
export function skyTheme(sky: Sky, isDay: boolean): { gradient: string; darkInk: boolean } {
  if (!isDay && sky !== 'storm') {
    return { gradient: 'linear-gradient(170deg, #070b1f 0%, #15204a 50%, #34356b 100%)', darkInk: false }
  }
  switch (sky) {
    case 'clear':
      return { gradient: 'linear-gradient(170deg, #1660d0 0%, #4f9ff0 48%, #f7c98d 100%)', darkInk: false }
    case 'partly':
      return { gradient: 'linear-gradient(170deg, #2f6cc0 0%, #79a9de 50%, #d7e3ef 100%)', darkInk: false }
    case 'cloud':
      return { gradient: 'linear-gradient(170deg, #4b5b70 0%, #7f8d9f 55%, #b9c3cf 100%)', darkInk: false }
    case 'fog':
      return { gradient: 'linear-gradient(170deg, #a3adb8 0%, #c8ced5 55%, #e6e9ec 100%)', darkInk: true }
    case 'drizzle':
    case 'rain':
      return { gradient: 'linear-gradient(170deg, #1d2f45 0%, #35506f 55%, #637e9c 100%)', darkInk: false }
    case 'snow':
      return { gradient: 'linear-gradient(170deg, #93acc7 0%, #cfdcea 55%, #f3f7fb 100%)', darkInk: true }
    case 'storm':
      return { gradient: 'linear-gradient(170deg, #12131f 0%, #2c2f4c 55%, #574a74 100%)', darkInk: false }
    default:
      return { gradient: 'linear-gradient(170deg, #070b1f 0%, #15204a 50%, #34356b 100%)', darkInk: false }
  }
}
