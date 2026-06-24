const API_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'currency_rates_cache';
const FALLBACK_TTL_MS = 60 * 60 * 1000;

let memoryCache = null;

const currencyDisplayNames = new Intl.DisplayNames(['en'], { type: 'currency' });

/**
 * @typedef {Object} ExchangeRateResponse
 * @property {'success' | 'error'} result
 * @property {number} time_last_update_unix
 * @property {string} time_last_update_utc
 * @property {number} time_next_update_unix
 * @property {string} time_next_update_utc
 * @property {string} base_code
 * @property {Record<string, number>} rates
 */

/**
 * @param {ExchangeRateResponse} data
 * @returns {number}
 */
function getCacheExpiry(data) {
  if (data?.time_next_update_unix) {
    return data.time_next_update_unix * 1000;
  }
  return Date.now() + FALLBACK_TTL_MS;
}

/**
 * @returns {Promise<ExchangeRateResponse>}
 */
export async function fetchExchangeRates({ forceRefresh = false } = {}) {
  if (!forceRefresh && memoryCache && Date.now() < memoryCache.expiresAt) {
    return memoryCache.data;
  }

  if (!forceRefresh) {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Date.now() < parsed.expiresAt) {
          memoryCache = parsed;
          return parsed.data;
        }
      }
    } catch {
      localStorage.removeItem(CACHE_KEY);
    }
  }

  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Unable to reach the exchange rate service. Please try again later.');
  }

  /** @type {ExchangeRateResponse} */
  const data = await response.json();

  if (data.result !== 'success') {
    throw new Error('Exchange rates are temporarily unavailable. Please try again shortly.');
  }

  const cacheEntry = {
    data,
    expiresAt: getCacheExpiry(data),
  };

  memoryCache = cacheEntry;

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheEntry));
  } catch {
    // Storage quota or privacy mode — in-memory cache still works.
  }

  return data;
}

/**
 * @param {Record<string, number>} rates
 * @returns {{ code: string, name: string }[]}
 */
export function buildCurrencyList(rates) {
  return Object.keys(rates)
    .map((code) => ({
      code,
      name: getCurrencyName(code),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * @param {string} code
 * @returns {string}
 */
export function getCurrencyName(code) {
  try {
    return currencyDisplayNames.of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * @param {string | number} amount
 * @param {string} from
 * @param {string} to
 * @param {Record<string, number>} rates
 * @returns {number | null}
 */
export function convertCurrency(amount, from, to, rates) {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return null;
  }

  if (!rates?.[from] || !rates?.[to]) {
    return null;
  }

  if (from === to) {
    return numericAmount;
  }

  const amountInBase = numericAmount / rates[from];
  return amountInBase * rates[to];
}

/**
 * @param {string} from
 * @param {string} to
 * @param {Record<string, number>} rates
 * @returns {number | null}
 */
export function getExchangeRate(from, to, rates) {
  if (!rates?.[from] || !rates?.[to]) {
    return null;
  }

  if (from === to) {
    return 1;
  }

  return rates[to] / rates[from];
}

/**
 * @param {number | null} value
 * @param {string} currencyCode
 * @returns {string}
 */
export function formatCurrencyAmount(value, currencyCode) {
  if (value === null || !Number.isFinite(value)) {
    return '—';
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}

/**
 * @param {number} rate
 * @returns {string}
 */
export function formatRate(rate) {
  if (!Number.isFinite(rate)) {
    return '—';
  }

  if (rate >= 1000) {
    return rate.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  if (rate >= 1) {
    return rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }

  return rate.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 6 });
}
