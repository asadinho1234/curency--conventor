import { useEffect, useState } from 'react';
import ConverterCard from './components/ConverterCard';
import Header from './components/Header';
import { useCurrencyConverter } from './hooks/useCurrencyConverter';
import './App.css';

const THEME_KEY = 'currency_converter_theme';

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage errors.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const converter = useCurrencyConverter();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors.
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  return (
    <div className="app">
      <div className="app__background" aria-hidden="true" />

      <main className="app__main">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <ConverterCard
          amount={converter.amount}
          fromCurrency={converter.fromCurrency}
          toCurrency={converter.toCurrency}
          currencies={converter.currencies}
          convertedAmount={converter.convertedAmount}
          exchangeRate={converter.exchangeRate}
          loading={converter.loading}
          refreshing={converter.refreshing}
          error={converter.error}
          amountError={converter.amountError}
          favorites={converter.favorites}
          history={converter.history}
          isFavorite={converter.isFavorite}
          onAmountChange={converter.handleAmountChange}
          onFromChange={converter.setFromCurrency}
          onToChange={converter.setToCurrency}
          onSwap={converter.swapCurrencies}
          onConvert={converter.handleConvert}
          onRetry={converter.retry}
          onToggleFavorite={converter.toggleFavorite}
          onApplyFavorite={converter.applyFavorite}
        />

        <footer className="app__footer">
          <p>
            Exchange rates provided by{' '}
            <a
              href="https://www.exchangerate-api.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              ExchangeRate-API
            </a>
          </p>
          {converter.lastUpdated && (
            <p className="app__footer-updated">
              Last updated:{' '}
              <time dateTime={converter.lastUpdated}>
                {new Date(converter.lastUpdated).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </time>
            </p>
          )}
        </footer>
      </main>
    </div>
  );
}
