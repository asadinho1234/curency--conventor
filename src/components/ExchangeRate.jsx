import { formatRate } from '../services/currencyApi';

export default function ExchangeRate({ fromCurrency, toCurrency, rate, loading }) {
  if (loading) {
    return (
      <div className="exchange-rate exchange-rate--loading" aria-live="polite">
        <span className="exchange-rate__pulse" />
        Fetching latest rate…
      </div>
    );
  }

  if (rate === null) {
    return null;
  }

  return (
    <div className="exchange-rate" aria-live="polite">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 12h16M14 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        1 {fromCurrency} = <strong>{formatRate(rate)}</strong> {toCurrency}
      </span>
    </div>
  );
}
