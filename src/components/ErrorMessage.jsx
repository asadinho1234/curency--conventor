export default function ErrorMessage({ message, onRetry }) {
  if (!message) {
    return null;
  }

  return (
    <div className="error-message" role="alert">
      <div className="error-message__icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M12 7v6M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="error-message__content">
        <p className="error-message__title">Unable to load rates</p>
        <p className="error-message__text">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="error-message__retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
