import { useEffect, useRef, useState } from 'react'
import { describeWeather, getForecast, searchPlaces, type Forecast, type Place } from './api'

const DEFAULT_PLACE: Place = {
  id: 2332459,
  name: 'Lagos',
  country: 'Nigeria',
  admin1: 'Lagos',
  latitude: 6.45407,
  longitude: 3.39467,
  timezone: 'Africa/Lagos',
}

function loadPlace(): Place {
  try {
    const saved = localStorage.getItem('place')
    return saved ? (JSON.parse(saved) as Place) : DEFAULT_PLACE
  } catch {
    return DEFAULT_PLACE
  }
}

export function WeatherPanel() {
  const [place, setPlace] = useState<Place>(loadPlace)
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Place[]>([])
  const debounce = useRef<number | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    getForecast(place)
      .then((f) => !cancelled && setForecast(f))
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false))
    localStorage.setItem('place', JSON.stringify(place))
    return () => {
      cancelled = true
    }
  }, [place])

  useEffect(() => {
    window.clearTimeout(debounce.current)
    if (query.trim().length < 2) {
      setSuggestions([])
      return
    }
    debounce.current = window.setTimeout(() => {
      searchPlaces(query.trim())
        .then(setSuggestions)
        .catch(() => setSuggestions([]))
    }, 300)
  }, [query])

  function choose(p: Place) {
    setPlace(p)
    setQuery('')
    setSuggestions([])
  }

  const now = forecast?.current
  const nowInfo = now ? describeWeather(now.weather_code, now.is_day === 1) : null

  return (
    <section className="card">
      <div className="card-head">
        <h2>Weather</h2>
        <span className="muted small">7-day forecast</span>
      </div>

      <div className="search">
        <input
          type="search"
          placeholder="Search a city, e.g. Abuja, London, Accra…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && suggestions[0] && choose(suggestions[0])}
          aria-label="Search for a city"
        />
        {suggestions.length > 0 && (
          <ul className="suggestions" role="listbox">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button onClick={() => choose(s)}>
                  {s.name}
                  <span className="muted small">
                    {[s.admin1, s.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="error">Couldn't load the forecast: {error}</p>}

      {loading && !forecast && <div className="skeleton tall" />}

      {now && nowInfo && forecast && (
        <div className={loading ? 'fading' : ''}>
          <div className="now">
            <div className="now-icon" aria-hidden>{nowInfo.icon}</div>
            <div>
              <div className="now-temp">{Math.round(now.temperature_2m)}°C</div>
              <div className="now-label">
                {nowInfo.label} in <strong>{place.name}</strong>
                <span className="muted">, {place.country}</span>
              </div>
            </div>
          </div>

          <dl className="stats">
            <div>
              <dt>Feels like</dt>
              <dd>{Math.round(now.apparent_temperature)}°C</dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{now.relative_humidity_2m}%</dd>
            </div>
            <div>
              <dt>Wind</dt>
              <dd>{Math.round(now.wind_speed_10m)} km/h</dd>
            </div>
          </dl>

          <ol className="days">
            {forecast.daily.time.map((day, i) => {
              const info = describeWeather(forecast.daily.weather_code[i])
              const label =
                i === 0 ? 'Today' : new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' })
              return (
                <li key={day} title={info.label}>
                  <span className="day-name">{label}</span>
                  <span className="day-icon" aria-hidden>{info.icon}</span>
                  <span className="day-temp">
                    <strong>{Math.round(forecast.daily.temperature_2m_max[i])}°</strong>{' '}
                    <span className="muted">{Math.round(forecast.daily.temperature_2m_min[i])}°</span>
                  </span>
                  <span className="muted small">💧 {forecast.daily.precipitation_probability_max[i] ?? 0}%</span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </section>
  )
}
