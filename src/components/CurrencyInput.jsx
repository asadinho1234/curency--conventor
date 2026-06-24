export default function CurrencyInput({
  id,
  label,
  value,
  onChange,
  error,
  disabled = false,
}) {
  return (
    <div className="currency-input">
      <label className="currency-input__label" htmlFor={id}>
        {label}
      </label>
      <div className={`currency-input__wrapper ${error ? 'currency-input__wrapper--error' : ''}`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          className="currency-input__field"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0.00"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="currency-input__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
