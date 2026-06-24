# Currency Converter

A portfolio-ready currency converter built with **React 18+** and **Vite**. Convert amounts between 160+ currencies using live exchange rates from [ExchangeRate-API](https://www.exchangerate-api.com/) (via `open.er-api.com`).

![React](https://img.shields.io/badge/React-19-2563EB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)

## Features

- Real-time exchange rate conversion
- 160+ currencies with searchable dropdowns (code + full name)
- Instant conversion as you type
- Swap source/target currencies with one click
- Live exchange rate display (`1 USD = 0.92 EUR`)
- Loading states, error handling, and retry
- **Dark mode** with system preference detection
- **Favorite currency pairs** (persisted in localStorage)
- **Conversion history** (last 10 conversions)
- Responsive, mobile-first layout
- Accessible UI with ARIA labels and keyboard support

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Clone or navigate to the project
cd curencyconventor

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── CurrencyInput.jsx    # Amount input with validation
│   ├── CurrencySelect.jsx   # Searchable currency dropdown
│   ├── ConverterCard.jsx    # Main converter UI
│   ├── ExchangeRate.jsx     # Rate display component
│   ├── Header.jsx           # Logo, title, theme toggle
│   ├── Loader.jsx           # Loading spinner
│   └── ErrorMessage.jsx     # Error alert with retry
├── services/
│   └── currencyApi.js       # API fetch, cache, conversion logic
├── hooks/
│   └── useCurrencyConverter.js  # Central state & business logic
├── App.jsx                  # Root layout & theme
├── App.css                  # Component styles
├── index.css                # Global reset & CSS variables
└── main.jsx                 # React entry point
```

## Architecture & Data Flow

```
┌─────────────┐     mount      ┌──────────────────────────┐
│   App.jsx   │ ─────────────► │ useCurrencyConverter()   │
└─────────────┘                └────────────┬─────────────┘
                                            │
                              fetchExchangeRates()
                                            │
                                            ▼
                               ┌────────────────────────┐
                               │   currencyApi.js       │
                               │  • Memory cache        │
                               │  • localStorage cache  │
                               │  • Cross-rate convert  │
                               └────────────┬───────────┘
                                            │
                                            ▼
                               ┌────────────────────────┐
                               │  open.er-api.com API   │
                               └────────────────────────┘

User Input (amount, from, to)
        │
        ▼
useMemo → convertCurrency() → convertedAmount (instant)
useMemo → getExchangeRate() → exchangeRate display
```

### Layer Responsibilities

| Layer | Role |
|-------|------|
| **Components** | Presentational UI — receive props, emit events |
| **Hook** | State management, side effects, validation, persistence |
| **Service** | API calls, caching, pure conversion/formatting functions |

### API Integration

Rates are fetched from:

```
GET https://open.er-api.com/v6/latest/USD
```

The response includes all currency rates relative to USD. Cross-currency conversion uses:

```
converted = amount × (rates[to] / rates[from])
```

### Caching Strategy

To minimize API calls:

1. **In-memory cache** — reused for the current session
2. **localStorage cache** — persists across page reloads until `time_next_update_unix`
3. **Manual refresh** — the Convert button forces a fresh API fetch

## Color Palette

| Token | Light | Usage |
|-------|-------|-------|
| Primary | `#2563EB` | Buttons, accents |
| Secondary | `#1E40AF` | Hover states |
| Success | `#10B981` | Converted amount |
| Background | `#F8FAFC` | Page background |
| Card | `#FFFFFF` | Converter card |
| Text Primary | `#0F172A` | Headings, values |
| Text Secondary | `#64748B` | Labels, metadata |
| Border | `#E2E8F0` | Inputs, dividers |
| Error | `#EF4444` | Validation & API errors |

Dark mode variants are defined via CSS custom properties in `index.css`.

## Performance Best Practices

- **Single API call** — all rates fetched once; conversions are computed client-side
- **useMemo** — derived values (converted amount, exchange rate, currency list) memoized
- **useCallback** — stable event handlers prevent unnecessary re-renders
- **TTL-based cache** — respects API `time_next_update_unix` for freshness
- **Lazy dropdown rendering** — search filters the list without extra API calls

## Scalability Notes

- The service layer is decoupled from React — easy to swap APIs or add server-side proxy
- The custom hook centralizes logic — components stay thin and testable
- Pure functions in `currencyApi.js` are unit-test friendly
- CSS variables enable theming without component changes

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## License

MIT
