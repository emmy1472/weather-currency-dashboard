import { WeatherPanel } from './WeatherPanel'
import { CurrencyPanel } from './CurrencyPanel'

const today = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()

export default function App() {
  return (
    <div className="grain min-h-screen">
      <div className="mx-auto max-w-[1180px] px-5 pb-16 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4 pt-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.14em] text-mute">{today} · WEATHER & EXCHANGE</p>
            <h1 className="font-display text-[44px] leading-none tracking-tight sm:text-[56px]">
              The Almanac<span className="text-signal">.</span>
            </h1>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-ink-2">
            Today's sky for any city on earth, and what the Naira is worth against the world.
          </p>
        </header>

        <main className="grid gap-x-12 gap-y-14 pt-10 lg:grid-cols-[1.35fr_1fr]">
          <WeatherPanel />
          <CurrencyPanel />
        </main>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 font-mono text-[11px] text-mute">
          <span>
            data:{' '}
            <a className="underline decoration-rule underline-offset-4 hover:text-ink" href="https://open-meteo.com" target="_blank" rel="noreferrer">
              open-meteo
            </a>{' '}
            ·{' '}
            <a className="underline decoration-rule underline-offset-4 hover:text-ink" href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
              exchangerate-api
            </a>
          </span>
          <a href="https://github.com/emmy1472/weather-currency-dashboard" className="hover:text-ink">
            source on github ↗
          </a>
        </footer>
      </div>
    </div>
  )
}
