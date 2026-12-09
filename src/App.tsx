import { useEffect, useState } from 'react'
import { WeatherPanel } from './WeatherPanel'
import { CurrencyPanel } from './CurrencyPanel'

type Theme = 'light' | 'dark'

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme') as Theme | null
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Weather &amp; Currency</h1>
          <p className="muted">Live forecasts and Naira exchange rates in one place.</p>
        </div>
        <button
          className="icon-btn"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <main className="grid">
        <WeatherPanel />
        <CurrencyPanel />
      </main>

      <footer className="muted small">
        Data: <a href="https://open-meteo.com" target="_blank" rel="noreferrer">Open-Meteo</a> ·{' '}
        <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">ExchangeRate-API</a> · Built with React + TypeScript
      </footer>
    </div>
  )
}
