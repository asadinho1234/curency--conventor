import { formatCurrencyAmount } from '../services/currencyApi';
import CurrencyInput from './CurrencyInput';
import CurrencySelect from './CurrencySelect';
import ErrorMessage from './ErrorMessage';
import ExchangeRate from './ExchangeRate';
import Loader from './Loader';

export default function ConverterCard({
  amount,
  fromCurrency,
  toCurrency,
  currencies,
  convertedAmount,
  exchangeRate,
  loading,
  refreshing,
  error,
  amountError,
  favorites,
  history,
  isFavorite,
  onAmountChange,
  onFromChange,
  onToChange,
  onSwap,
  onConvert,
  onRetry,
  onToggleFavorite,
  onApplyFavorite,
}) {
  if (loading && !currencies.length) {
    return (
      <section className="converter-card converter-card--centered" aria-label="Currency converter">
        <Loader />
      </section>
    );
  }

  return (
    <section className="converter-card" aria-label="Currency converter">
      {error && <ErrorMessage message={error} onRetry={onRetry} />}

      <div className="converter-card__grid">
        <CurrencyInput
          id="amount"
          label="Amount"
          value={amount}
          onChange={onAmountChange}
          error={amountError}
          disabled={Boolean(error) && !currencies.length}
        />

        <div className="converter-card__currencies">
          <CurrencySelect
            id="from-currency"
            label="From"
            value={fromCurrency}
            onChange={onFromChange}
            currencies={currencies}
            disabled={!currencies.length}
          />

          <button
            type="button"
            className="swap-button"
            onClick={onSwap}
            aria-label="Swap currencies"
            title="Swap currencies"
            disabled={!currencies.length}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M7 16V4M7 4L3 8M7 4l4 4M17 8v12M17 20l4-4M17 20l-4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <CurrencySelect
            id="to-currency"
            label="To"
            value={toCurrency}
            onChange={onToChange}
            currencies={currencies}
            disabled={!currencies.length}
          />
        </div>
      </div>

      <div className="converter-card__result" aria-live="polite" aria-atomic="true">
        <span className="converter-card__result-label">Converted amount</span>
        <p className="converter-card__result-value">
          {convertedAmount !== null
            ? formatCurrencyAmount(convertedAmount, toCurrency)
            : '—'}
        </p>
      </div>

      <ExchangeRate
        fromCurrency={fromCurrency}
        toCurrency={toCurrency}
        rate={exchangeRate}
        loading={refreshing}
      />

      <div className="converter-card__actions">
        <button
          type="button"
          className="convert-button"
          onClick={onConvert}
          disabled={!currencies.length || Boolean(amountError) || Boolean(error)}
        >
          {refreshing ? 'Refreshing…' : 'Convert'}
        </button>

        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'favorite-button--active' : ''}`}
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          title={isFavorite ? 'Remove favorite' : 'Save favorite pair'}
          disabled={!currencies.length}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              fill={isFavorite ? 'currentColor' : 'none'}
            />
          </svg>
        </button>
      </div>

      {favorites.length > 0 && (
        <div className="converter-card__favorites">
          <h3 className="converter-card__section-title">Favorite pairs</h3>
          <div className="chip-group">
            {favorites.map(([from, to]) => (
              <button
                key={`${from}-${to}`}
                type="button"
                className={`chip ${
                  from === fromCurrency && to === toCurrency ? 'chip--active' : ''
                }`}
                onClick={() => onApplyFavorite([from, to])}
              >
                {from} → {to}
              </button>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="converter-card__history">
          <h3 className="converter-card__section-title">Recent conversions</h3>
          <ul className="history-list">
            {history.map((entry) => (
              <li key={entry.id} className="history-list__item">
                <span className="history-list__pair">
                  {entry.amount} {entry.from} → {formatCurrencyAmount(entry.result, entry.to)}
                </span>
                <time className="history-list__time" dateTime={entry.timestamp}>
                  {new Date(entry.timestamp).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
