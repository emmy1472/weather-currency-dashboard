import { useEffect, useMemo, useState } from 'react'
import { getRates, type Rates } from './api'

const CURRENCIES: Record<string, string> = {
  NGN: 'Nigerian Naira',
  USD: 'US Dollar',
  GBP: 'British Pound',
  EUR: 'Euro',
  CAD: 'Canadian Dollar',
  GHS: 'Ghanaian Cedi',
  KES: 'Kenyan Shilling',
  ZAR: 'South African Rand',
  AED: 'UAE Dirham',
  CNY: 'Chinese Yuan',
}

const WATCHLIST = ['USD', 'GBP', 'EUR', 'CAD', 'GHS']

function format(value: number, currency: string) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: value < 1 ? 4 : 2,
  }).format(value)
}

export function CurrencyPanel() {
  const [rates, setRates] = useState<Rates | null>(null)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('10000')
  const [from, setFrom] = useState('NGN')
  const [to, setTo] = useState('USD')

  useEffect(() => {
    // One request with NGN as the base gives every cross rate we need.
    getRates('NGN')
      .then(setRates)
      .catch((e: Error) => setError(e.message))
  }, [])

  const result = useMemo(() => {
    const n = Number(amount)
    if (!rates || !Number.isFinite(n)) return null
    const inNgn = n / rates.rates[from]
    return inNgn * rates.rates[to]
  }, [rates, amount, from, to])

  return (
    <section className="card">
      <div className="card-head">
        <h2>Currency converter</h2>
        {rates && (
          <span className="muted small">
            Updated {new Date(rates.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </span>
        )}
      </div>

      {error && <p className="error">Couldn't load rates: {error}</p>}

      <div className="converter">
        <label>
          <span className="small muted">Amount</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label>
          <span className="small muted">From</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {Object.entries(CURRENCIES).map(([code, name]) => (
              <option key={code} value={code}>
                {code} · {name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="icon-btn swap"
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
          aria-label="Swap currencies"
          title="Swap"
        >
          ⇅
        </button>
        <label>
          <span className="small muted">To</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {Object.entries(CURRENCIES).map(([code, name]) => (
              <option key={code} value={code}>
                {code} · {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="result" aria-live="polite">
        {rates && result !== null ? (
          <>
            <div className="muted small">{format(Number(amount) || 0, from)} =</div>
            <div className="result-value">{format(result, to)}</div>
          </>
        ) : (
          !error && <div className="skeleton" />
        )}
      </div>

      <h3 className="small muted upper">₦1,000 is worth</h3>
      <ul className="watchlist">
        {WATCHLIST.map((code) => (
          <li key={code}>
            <span>
              <strong>{code}</strong> <span className="muted small">{CURRENCIES[code]}</span>
            </span>
            <span>{rates ? format(1000 * rates.rates[code], code) : '—'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
