import { useEffect, useMemo, useState } from 'react'
import { ArrowDownUp } from 'lucide-react'
import { getRates, type Rates } from './api'
import { Label, SectionHead, field } from './ui'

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
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: value < 1 ? 4 : 2 }).format(value)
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
    return (n / rates.rates[from]) * rates.rates[to]
  }, [rates, amount, from, to])

  const select = (value: string, onChange: (v: string) => void, label: string) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className={`${field} font-mono text-[13px]`}>
      {Object.entries(CURRENCIES).map(([code, name]) => (
        <option key={code} value={code}>
          {code} · {name}
        </option>
      ))}
    </select>
  )

  return (
    <section>
      <SectionHead
        index="02"
        title="Exchange"
        right={
          rates && (
            <span className="font-mono text-[11px] text-mute">
              rates of {new Date(rates.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </span>
          )
        }
      />

      {error && <p className="mb-4 border-l-2 border-loss pl-3 text-[13px] text-loss">Couldn't load rates: {error}</p>}

      <div className="space-y-3">
        <label className="block">
          <Label className="mb-1.5">Amount</Label>
          <input type="number" inputMode="decimal" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${field} font-mono text-[15px]`} />
        </label>
        <div className="grid grid-cols-[1fr_auto] items-end gap-x-2 gap-y-3">
          <label className="block">
            <Label className="mb-1.5">From</Label>
            {select(from, setFrom, 'From currency')}
          </label>
          <span />
          <label className="block">
            <Label className="mb-1.5">To</Label>
            {select(to, setTo, 'To currency')}
          </label>
          <button
            onClick={() => {
              setFrom(to)
              setTo(from)
            }}
            aria-label="Swap currencies"
            title="Swap"
            className="grid h-10 w-10 place-items-center rounded-md border border-rule bg-sheet text-ink-2 hover:border-ink-2 hover:text-ink"
          >
            <ArrowDownUp size={16} />
          </button>
          
        </div>
      </div>

      <div className="mt-6 border-y border-ink py-5" aria-live="polite">
        {rates && result !== null ? (
          <>
            <div className="font-mono text-[12px] text-mute">{format(Number(amount) || 0, from)} =</div>
            <div className="mt-1 font-display text-[52px] leading-none tracking-tight break-words text-signal">{format(result, to)}</div>
          </>
        ) : (
          !error && <div className="h-16 animate-pulse rounded-md bg-rule-2" />
        )}
      </div>

      <Label className="mb-2 mt-8">₦1,000 buys</Label>
      <ul>
        {WATCHLIST.map((code) => (
          <li key={code} className="flex items-baseline justify-between border-b border-rule py-2.5 text-[14px]">
            <span>
              <span className="mr-2 font-mono text-[12px] font-medium">{code}</span>
              <span className="text-ink-2">{CURRENCIES[code]}</span>
            </span>
            <span className="font-mono text-[13px] tabular-nums">{rates ? format(1000 * rates.rates[code], code) : '—'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
