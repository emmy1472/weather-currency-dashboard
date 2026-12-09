import { useEffect, useMemo, useState } from 'react'
import { ArrowDownUp } from 'lucide-react'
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

const WATCHLIST = ['USD', 'GBP', 'EUR', 'GHS']

function format(value: number, currency: string) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: value < 1 ? 4 : 2 }).format(value)
}

const inputCls = 'h-11 w-full rounded-xl bg-white/15 px-3 text-[15px] outline-none ring-1 ring-white/25 focus:ring-white/70'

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
    return (n / rates.rates[from]) * rates.rates[to]
  }, [rates, amount, from, to])

  const select = (value: string, onChange: (v: string) => void, label: string) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className={inputCls}>
      {Object.entries(CURRENCIES).map(([code, name]) => (
        <option key={code} value={code}>
          {code} — {name}
        </option>
      ))}
    </select>
  )

  return (
    <section className="glass rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-[13px] font-semibold tracking-[0.08em] uppercase opacity-80">Naira exchange</h2>
        {rates && <span className="text-[12px] opacity-70">updated {new Date(rates.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
      </div>

      {error && <p className="mb-3 text-[13.5px]">Couldn't load rates: {error}</p>}

      <div className="space-y-2.5">
        <input type="number" inputMode="decimal" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" className={`${inputCls} text-[18px] font-semibold`} />
        <div className="grid grid-cols-[1fr_auto] gap-2.5">
          <div className="space-y-2.5">
            {select(from, setFrom, 'From currency')}
            {select(to, setTo, 'To currency')}
          </div>
          <button
            onClick={() => {
              setFrom(to)
              setTo(from)
            }}
            aria-label="Swap currencies"
            title="Swap"
            className="grid w-11 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25"
          >
            <ArrowDownUp size={18} />
          </button>
        </div>
      </div>

      <div className="mt-5" aria-live="polite">
        {rates && result !== null ? (
          <>
            <div className="text-[13px] opacity-75">{format(Number(amount) || 0, from)} is</div>
            <div className="text-[40px] leading-tight font-light tracking-tight break-words">{format(result, to)}</div>
          </>
        ) : (
          !error && <div className="h-14 animate-pulse rounded-xl bg-white/15" />
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {WATCHLIST.map((code) => (
          <div key={code} className="rounded-xl bg-white/10 px-3 py-2.5">
            <div className="text-[11.5px] opacity-75">₦1,000 in {code}</div>
            <div className="text-[16px] font-semibold">{rates ? format(1000 * rates.rates[code], code) : '—'}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
