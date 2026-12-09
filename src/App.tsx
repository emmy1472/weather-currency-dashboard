import { useEffect, useRef, useState } from 'react'
import { Droplets, MapPin, Search, Thermometer, Wind } from 'lucide-react'
import clsx from 'clsx'
import { describeWeather, getForecast, searchPlaces, skyTheme, type Forecast, type Place } from './api'
import { SkyIcon } from './SkyIcon'
import { CurrencyPanel } from './CurrencyPanel'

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

export default function App() {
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
  const isDay = now ? now.is_day === 1 : true
  const info = now ? describeWeather(now.weather_code, isDay) : null
  const theme = info ? skyTheme(info.sky, isDay) : skyTheme('clear-night', false)

  // Local time at the chosen place
  const localTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: place.timezone || undefined })
  const localDate = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: place.timezone || undefined })

  return (
    <div className={clsx('sky relative', theme.darkInk ? 'dark-ink text-slate-900' : 'text-white')} style={{ ['--sky' as string]: theme.gradient }}>
      <div className="relative mx-auto max-w-[1120px] px-5 pb-16 sm:px-8">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <SkyIcon sky={info?.sky ?? 'partly'} size={22} strokeWidth={2} />
            Skyline
          </div>
          <div className="relative w-full sm:w-80">
            <label className="glass flex h-11 items-center gap-2 rounded-full px-4">
              <Search size={16} className="opacity-80" aria-hidden />
              <input
                type="search"
                placeholder="Search any city"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && suggestions[0] && choose(suggestions[0])}
                aria-label="Search for a city"
                className={clsx('w-full bg-transparent text-[14px] outline-none', theme.darkInk ? 'placeholder:text-slate-700' : 'placeholder:text-white/70')}
              />
            </label>
            {suggestions.length > 0 && (
              <ul role="listbox" className="absolute inset-x-0 top-[calc(100%+8px)] z-20 overflow-hidden rounded-2xl bg-white/90 text-slate-900 shadow-2xl backdrop-blur-xl">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => choose(s)} className="flex w-full items-baseline justify-between gap-4 px-4 py-3 text-left text-[14px] font-medium hover:bg-slate-900/5">
                      {s.name}
                      <span className="text-[12px] font-normal text-slate-500">{[s.admin1, s.country].filter(Boolean).join(', ')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        {error && <p className="glass mt-4 rounded-2xl px-4 py-3 text-[14px]">Couldn't load the forecast: {error}</p>}

        {/* Hero */}
        {now && info && forecast ? (
          <section key={place.id} className={clsx('fade-in pt-8 pb-12 sm:pt-14', loading && 'opacity-60')}>
            <p className="flex items-center gap-1.5 text-[15px] font-semibold opacity-90">
              <MapPin size={16} />
              <span>
                {place.name}
                <span className="font-normal opacity-75">{`, ${place.country}`}</span>
              </span>
            </p>
            <p className="mt-1 text-[13px] opacity-75">
              {localDate} · {localTime} local time
            </p>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
              <div className="flex items-start">
                <span className="text-[140px] leading-[0.8] font-extralight tracking-[-0.06em] sm:text-[200px]">{Math.round(now.temperature_2m)}</span>
                <span className="mt-3 text-[40px] font-extralight opacity-80 sm:text-[56px]">°</span>
              </div>
              <div className="pb-2 text-right">
                <SkyIcon sky={info.sky} size={84} strokeWidth={1.2} className="ml-auto opacity-95" />
                <p className="mt-2 text-[24px] font-medium tracking-tight">{info.label}</p>
                <p className="text-[14px] opacity-80">
                  High {Math.round(forecast.daily.temperature_2m_max[0])}° · Low {Math.round(forecast.daily.temperature_2m_min[0])}°
                </p>
              </div>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Metric icon={<Thermometer size={16} />} label="Feels like" value={`${Math.round(now.apparent_temperature)}°`} />
              <Metric icon={<Droplets size={16} />} label="Humidity" value={`${now.relative_humidity_2m}%`} />
              <Metric icon={<Wind size={16} />} label="Wind" value={`${Math.round(now.wind_speed_10m)} km/h`} />
              <Metric icon={<Droplets size={16} />} label="Chance of rain" value={`${forecast.daily.precipitation_probability_max[0] ?? 0}%`} />
            </dl>
          </section>
        ) : (
          <div className="glass mt-14 h-[420px] animate-pulse rounded-3xl" />
        )}

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          {/* Week */}
          {forecast && (
            <section className="glass rounded-3xl p-5 sm:p-6">
              <h2 className="mb-3 text-[13px] font-semibold tracking-[0.08em] uppercase opacity-80">Next 7 days</h2>
              <ol>
                {forecast.daily.time.map((day, i) => {
                  const d = describeWeather(forecast.daily.weather_code[i])
                  const hi = Math.round(forecast.daily.temperature_2m_max[i])
                  const lo = Math.round(forecast.daily.temperature_2m_min[i])
                  const min = Math.min(...forecast.daily.temperature_2m_min)
                  const max = Math.max(...forecast.daily.temperature_2m_max)
                  const span = max - min || 1
                  return (
                    <li key={day} className="grid grid-cols-[4.5rem_2rem_2.5rem_1fr_2.5rem] items-center gap-3 border-t border-white/15 py-3 text-[15px] first:border-t-0">
                      <span className="font-semibold">{i === 0 ? 'Today' : new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                      <SkyIcon sky={d.sky} size={22} strokeWidth={1.6} />
                      <span className="text-right opacity-70">{lo}°</span>
                      {/* temperature range bar */}
                      <span className="relative h-1.5 rounded-full bg-white/20">
                        <span
                          className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-200 via-amber-200 to-orange-300"
                          style={{ left: `${((lo - min) / span) * 100}%`, right: `${100 - ((hi - min) / span) * 100}%` }}
                        />
                      </span>
                      <span className="font-semibold">{hi}°</span>
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          <CurrencyPanel />
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 text-[12.5px] opacity-75">
          <span>
            Weather by{' '}
            <a className="underline underline-offset-4" href="https://open-meteo.com" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>{' '}
            · Rates by{' '}
            <a className="underline underline-offset-4" href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
              ExchangeRate-API
            </a>
          </span>
          <a className="underline underline-offset-4" href="https://github.com/emmy1472/weather-currency-dashboard">
            Source on GitHub
          </a>
        </footer>
      </div>
    </div>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-4 py-3.5">
      <dt className="flex items-center gap-1.5 text-[12.5px] opacity-80">
        {icon} {label}
      </dt>
      <dd className="mt-1 text-[24px] font-light tracking-tight">{value}</dd>
    </div>
  )
}
