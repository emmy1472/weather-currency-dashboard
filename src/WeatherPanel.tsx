import { useEffect, useRef, useState } from 'react'
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, MapPin, Moon, Search, Snowflake, Sun, Wind } from 'lucide-react'
import { describeWeather, getForecast, searchPlaces, type Forecast, type Place, type Sky } from './api'
import { Label, SectionHead } from './ui'

const DEFAULT_PLACE: Place = {
  id: 2332459,
  name: 'Lagos',
  country: 'Nigeria',
  admin1: 'Lagos',
  latitude: 6.45407,
  longitude: 3.39467,
  timezone: 'Africa/Lagos',
}

const ICONS: Record<Sky, typeof Sun> = {
  clear: Sun,
  'clear-night': Moon,
  partly: CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
}

function SkyIcon({ sky, size, className }: { sky: Sky; size: number; className?: string }) {
  const Icon = ICONS[sky]
  return <Icon size={size} strokeWidth={1.4} className={className} aria-hidden />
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
  const info = now ? describeWeather(now.weather_code, now.is_day === 1) : null

  return (
    <section>
      <SectionHead index="01" title="The sky" right={<span className="font-mono text-[11px] text-mute">7-day outlook</span>} />

      <div className="relative mb-8">
        <label className="flex h-10 items-center gap-2 rounded-md border border-rule bg-sheet px-3 text-ink-2 focus-within:border-ink-2">
          <Search size={15} aria-hidden />
          <input
            type="search"
            placeholder="Search a city: Abuja, London, Accra…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && suggestions[0] && choose(suggestions[0])}
            aria-label="Search for a city"
            className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-mute"
          />
        </label>
        {suggestions.length > 0 && (
          <ul role="listbox" className="absolute inset-x-0 top-[calc(100%+4px)] z-10 border border-ink bg-sheet shadow-[0_18px_40px_-16px_rgb(0_0_0/0.35)]">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => choose(s)}
                  className="flex w-full items-baseline justify-between gap-4 border-b border-rule px-3 py-2.5 text-left text-[14px] last:border-b-0 hover:bg-rule-2"
                >
                  {s.name}
                  <span className="font-mono text-[11px] text-mute">{[s.admin1, s.country].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="border-l-2 border-loss pl-3 text-[13px] text-loss">Couldn't load the forecast: {error}</p>}
      {loading && !forecast && <div className="h-72 animate-pulse rounded-md bg-rule-2" />}

      {now && info && forecast && (
        <div className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-mute uppercase">
                <MapPin size={12} /> {place.name}, {place.country}
              </p>
              <div className="mt-1 font-display text-[120px] leading-[0.85] tracking-tight sm:text-[148px]">
                {Math.round(now.temperature_2m)}
                <span className="align-top text-[0.45em] text-mute">°C</span>
              </div>
              <p className="mt-3 text-[16px]">
                {info.label}
                <span className="text-mute">, feels like {Math.round(now.apparent_temperature)}°</span>
              </p>
            </div>
            <SkyIcon sky={info.sky} size={112} className="text-signal" />
          </div>

          <dl className="mt-8 grid grid-cols-3 border-y border-rule">
            <Stat icon={<Droplets size={14} />} label="Humidity" value={`${now.relative_humidity_2m}%`} />
            <Stat icon={<Wind size={14} />} label="Wind" value={`${Math.round(now.wind_speed_10m)} km/h`} />
            <Stat
              icon={<CloudRain size={14} />}
              label="Rain today"
              value={`${forecast.daily.precipitation_probability_max[0] ?? 0}%`}
            />
          </dl>

          <ol className="mt-8">
            {forecast.daily.time.map((day, i) => {
              const d = describeWeather(forecast.daily.weather_code[i])
              const label = i === 0 ? 'Today' : new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long' })
              const hi = Math.round(forecast.daily.temperature_2m_max[i])
              const lo = Math.round(forecast.daily.temperature_2m_min[i])
              return (
                <li key={day} className="grid grid-cols-[1fr_auto_4.5rem_6rem] items-center gap-4 border-b border-rule py-2.5 text-[14px] sm:grid-cols-[9rem_1fr_auto_4.5rem_6rem]">
                  <span className={i === 0 ? 'font-medium' : ''}>{label}</span>
                  <span className="hidden text-ink-2 sm:block">{d.label}</span>
                  <SkyIcon sky={d.sky} size={20} className="text-ink-2" />
                  <span className="flex items-center gap-1 font-mono text-[12px] text-mute">
                    <Droplets size={12} /> {forecast.daily.precipitation_probability_max[i] ?? 0}%
                  </span>
                  <span className="text-right font-mono text-[13px] tabular-nums">
                    {hi}° <span className="text-mute">/ {lo}°</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </section>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="border-r border-rule py-4 pl-4 first:pl-0 last:border-r-0">
      <dt className="flex items-center gap-1.5 text-mute">
        {icon}
        <Label>{label}</Label>
      </dt>
      <dd className="mt-1.5 font-mono text-[18px] tabular-nums">{value}</dd>
    </div>
  )
}
