import { Link } from 'react-router-dom'
import { ErrorMessage, Spinner } from './PageState'
import useAsync from '../hooks/useAsync'
import { fetchMatches } from '../services/mockService'

const LEVEL_BADGE = { Beginner: 'bg-success', Intermediate: 'bg-warning text-dark', Advanced: 'bg-danger' }

// "Smart Match": skills ranked by how well they fit what you want to learn
// and what you can teach back. Scored by the Java backend (Streams).
export default function SmartMatches() {
  const { data, loading, error, reload } = useAsync(fetchMatches)

  return (
    <div className="card stat-card p-3 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0">Smart Matches for you</h6>
        {data && (
          <span className={`badge ${data.source === 'java' ? 'bg-success' : 'bg-secondary'}`}>
            {data.source === 'java' ? 'Scored by Java Streams' : 'Demo data'}
          </span>
        )}
      </div>

      {loading && <Spinner label="Finding your best matches..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {data && data.matches.length === 0 && (
        <p className="text-muted mb-0">No matches yet. Add skills you want to learn on your profile.</p>
      )}

      {data && (
        <div className="row g-3">
          {data.matches.map((m) => (
            <div className="col-md-6" key={m.skillId}>
              <div className="border rounded p-3 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <div>
                    <strong>{m.name}</strong>
                    <span className={`badge ms-2 ${LEVEL_BADGE[m.level]}`}>{m.level}</span>
                    <div className="text-muted small">Taught by {m.teacher}</div>
                  </div>
                  <span className="fw-bold text-primary">{m.score}%</span>
                </div>
                <div className="progress mb-2" style={{ height: '6px' }} aria-label={`${m.score}% match`}>
                  <div className="progress-bar" style={{ width: `${m.score}%` }} />
                </div>
                <ul className="small text-muted ps-3 mb-2">
                  {m.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <Link
                  to={`/browse-skills?q=${encodeURIComponent(m.name)}`}
                  className="btn btn-sm btn-outline-primary mt-auto align-self-start"
                >
                  Request exchange
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
