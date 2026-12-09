# ⛅ Weather & Currency Dashboard

**Live demo → [weather-currency-dashboard.vercel.app](https://weather-currency-dashboard.vercel.app)**

A fast, responsive dashboard that shows the live weather and 7-day forecast for any city in the world, next to a currency converter built around the Nigerian Naira.

![Screenshot of the dashboard](docs/screenshot.jpg)

## Features

- **City search with autocomplete.** Debounced requests to a geocoding API, and the last city you picked is remembered.
- **Current conditions:** temperature, feels-like, humidity and wind, plus a **7-day forecast** with rain probability.
- **Currency converter** for NGN, USD, GBP, EUR, CAD, GHS, KES, ZAR, AED and CNY, with a one-click swap.
- **"₦1,000 is worth…"** watchlist of the major currencies.
- **Light and dark mode** that follows your system setting and remembers your choice.
- Loading skeletons, error states and an accessible layout that works on phones.

## Tech stack

| | |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Hand-written CSS with CSS variables for theming (no UI library) |
| Data | [Open-Meteo](https://open-meteo.com) forecast + geocoding APIs, [ExchangeRate-API](https://www.exchangerate-api.com) |
| Hosting | Vercel |

No API keys are needed, so the project runs as soon as you clone it.

## Run it locally

```bash
npm install
npm run dev
```

## What I'd add next

- Hourly forecast chart
- Historical exchange-rate chart for the last 30 days
- Geolocation ("use my location")
