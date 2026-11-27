// Shared loading + error UI.
//   <PageState loading={loading} error={error} onRetry={reload}>...page...</PageState>

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted" role="status">
      <div className="spinner-border text-primary mb-2" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button className="btn btn-sm btn-outline-danger ms-3" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export default function PageState({ loading, error, onRetry, loadingLabel, children }) {
  if (loading) return <Spinner label={loadingLabel} />
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />
  return children
}
