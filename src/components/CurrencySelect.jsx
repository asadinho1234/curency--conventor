import { useEffect, useId, useMemo, useRef, useState } from 'react';

export default function CurrencySelect({
  id,
  label,
  value,
  onChange,
  currencies,
  disabled = false,
}) {
  const fallbackId = useId();
  const selectId = id ?? fallbackId;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const selectedCurrency = useMemo(
    () => currencies.find((currency) => currency.code === value),
    [currencies, value],
  );

  const filteredCurrencies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return currencies;
    }

    return currencies.filter(
      (currency) =>
        currency.code.toLowerCase().includes(query) ||
        currency.name.toLowerCase().includes(query),
    );
  }, [currencies, search]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearch('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  function handleSelect(code) {
    onChange(code);
    setIsOpen(false);
    setSearch('');
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
    }
  }

  return (
    <div className="currency-select" ref={containerRef}>
      <label className="currency-select__label" htmlFor={selectId}>
        {label}
      </label>

      <button
        id={selectId}
        type="button"
        className="currency-select__trigger"
        onClick={() => !disabled && setIsOpen((open) => !open)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`${label}: ${selectedCurrency?.code ?? value}`}
      >
        <span className="currency-select__value">
          <span className="currency-select__code">{selectedCurrency?.code ?? value}</span>
          <span className="currency-select__name">{selectedCurrency?.name ?? 'Select currency'}</span>
        </span>
        <svg
          className={`currency-select__chevron ${isOpen ? 'currency-select__chevron--open' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {isOpen && (
        <div className="currency-select__dropdown" role="listbox" onKeyDown={handleKeyDown}>
          <div className="currency-select__search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              className="currency-select__search-input"
              placeholder="Search currency…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search currencies"
            />
          </div>

          <ul className="currency-select__list">
            {filteredCurrencies.length === 0 ? (
              <li className="currency-select__empty">No currencies found</li>
            ) : (
              filteredCurrencies.map((currency) => (
                <li key={currency.code}>
                  <button
                    type="button"
                    className={`currency-select__option ${
                      currency.code === value ? 'currency-select__option--selected' : ''
                    }`}
                    role="option"
                    aria-selected={currency.code === value}
                    onClick={() => handleSelect(currency.code)}
                  >
                    <span className="currency-select__option-code">{currency.code}</span>
                    <span className="currency-select__option-name">{currency.name}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
