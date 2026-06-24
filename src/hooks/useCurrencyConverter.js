import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildCurrencyList,
  convertCurrency,
  fetchExchangeRates,
  getExchangeRate,
} from '../services/currencyApi';

const STORAGE_KEYS = {
  from: 'currency_converter_from',
  to: 'currency_converter_to',
  amount: 'currency_converter_amount',
  favorites: 'currency_converter_favorites',
  history: 'currency_converter_history',
};

const MAX_HISTORY = 10;

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage failures in private browsing.
  }
}

function readJsonStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage failures.
  }
}

function validateAmount(value) {
  if (value === '' || value === '.') {
    return { isValid: false, message: 'Enter an amount to convert.' };
  }

  const numeric = parseFloat(value);

  if (!Number.isFinite(numeric)) {
    return { isValid: false, message: 'Please enter a valid number.' };
  }

  if (numeric < 0) {
    return { isValid: false, message: 'Amount cannot be negative.' };
  }

  return { isValid: true, message: '' };
}

export function useCurrencyConverter() {
  const [amount, setAmount] = useState(() => readStorage(STORAGE_KEYS.amount, '1'));
  const [fromCurrency, setFromCurrency] = useState(() => readStorage(STORAGE_KEYS.from, 'USD'));
  const [toCurrency, setToCurrency] = useState(() => readStorage(STORAGE_KEYS.to, 'EUR'));
  const [ratesData, setRatesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [amountError, setAmountError] = useState('');
  const [favorites, setFavorites] = useState(() =>
    readJsonStorage(STORAGE_KEYS.favorites, [['USD', 'EUR']]),
  );
  const [history, setHistory] = useState(() => readJsonStorage(STORAGE_KEYS.history, []));

  const refreshRates = useCallback(async ({ forceRefresh = false } = {}) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const data = await fetchExchangeRates({ forceRefresh });
      setRatesData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchExchangeRates()
      .then((data) => {
        if (!cancelled) {
          setRatesData(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Something went wrong. Please try again.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.from, fromCurrency);
  }, [fromCurrency]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.to, toCurrency);
  }, [toCurrency]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.amount, amount);
  }, [amount]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.history, history);
  }, [history]);

  const currencies = useMemo(
    () => (ratesData?.rates ? buildCurrencyList(ratesData.rates) : []),
    [ratesData],
  );

  const rates = ratesData?.rates ?? null;

  const convertedAmount = useMemo(() => {
    const validation = validateAmount(amount);
    if (!validation.isValid || !rates) {
      return null;
    }
    return convertCurrency(amount, fromCurrency, toCurrency, rates);
  }, [amount, fromCurrency, toCurrency, rates]);

  const exchangeRate = useMemo(() => {
    if (!rates) {
      return null;
    }
    return getExchangeRate(fromCurrency, toCurrency, rates);
  }, [fromCurrency, toCurrency, rates]);

  const handleAmountChange = useCallback((value) => {
    const sanitized = value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*)\./g, '$1');

    setAmount(sanitized);

    if (sanitized === '' || sanitized === '.') {
      setAmountError('');
      return;
    }

    const validation = validateAmount(sanitized);
    setAmountError(validation.isValid ? '' : validation.message);
  }, []);

  const swapCurrencies = useCallback(() => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  }, [fromCurrency, toCurrency]);

  const handleConvert = useCallback(() => {
    const validation = validateAmount(amount);
    setAmountError(validation.isValid ? '' : validation.message);

    if (!validation.isValid || convertedAmount === null) {
      return;
    }

    const entry = {
      id: `${Date.now()}-${fromCurrency}-${toCurrency}`,
      amount: parseFloat(amount),
      from: fromCurrency,
      to: toCurrency,
      result: convertedAmount,
      rate: exchangeRate,
      timestamp: new Date().toISOString(),
    };

    setHistory((prev) => [entry, ...prev.filter((item) => item.id !== entry.id)].slice(0, MAX_HISTORY));
    refreshRates({ forceRefresh: true });
  }, [amount, convertedAmount, exchangeRate, fromCurrency, refreshRates, toCurrency]);

  const toggleFavorite = useCallback(() => {
    const pairKey = `${fromCurrency}-${toCurrency}`;
    setFavorites((prev) => {
      const exists = prev.some(([from, to]) => `${from}-${to}` === pairKey);
      if (exists) {
        return prev.filter(([from, to]) => `${from}-${to}` !== pairKey);
      }
      return [[fromCurrency, toCurrency], ...prev].slice(0, 8);
    });
  }, [fromCurrency, toCurrency]);

  const applyFavorite = useCallback(([from, to]) => {
    setFromCurrency(from);
    setToCurrency(to);
  }, []);

  const isFavorite = useMemo(
    () => favorites.some(([from, to]) => from === fromCurrency && to === toCurrency),
    [favorites, fromCurrency, toCurrency],
  );

  return {
    amount,
    fromCurrency,
    toCurrency,
    currencies,
    convertedAmount,
    exchangeRate,
    lastUpdated: ratesData?.time_last_update_utc ?? null,
    loading,
    refreshing,
    error,
    amountError,
    favorites,
    history,
    isFavorite,
    setFromCurrency,
    setToCurrency,
    handleAmountChange,
    swapCurrencies,
    handleConvert,
    toggleFavorite,
    applyFavorite,
    retry: () => refreshRates({ forceRefresh: true }),
  };
}
