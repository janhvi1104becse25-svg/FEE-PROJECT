import { ErrorMessage, Spinner } from './PageState'
import StarRating from './StarRating'
import useAsync from '../hooks/useAsync'
import { fetchLeaderboardData } from '../services/mockService'

// The Java backend sends only a badge KEY; the icon for it lives here.
export const BADGE_ICON = {
  FIRST_STEP: '🚀',
  LEARNER: '📚',
  REVIEWER: '✍️',
  MENTOR: '🎓',
  TOP_RATED: '⭐',
  CROWD_FAVOURITE: '🔥'
}
const MEDAL = ['🥇', '🥈', '🥉']

// Top teachers (ranked by a Java PriorityQueue) + the badges you have unlocked.
export default function Leaderboard() {
  const { data, loading, error, reload } = useAsync(fetchLeaderboardData)

  return (
    <div className="card stat-card p-3 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0">Top Teachers</h6>
        {data && (
          <span className={`badge ${data.source === 'java' ? 'bg-success' : 'bg-secondary'}`}>
            {data.source === 'java' ? 'Ranked by Java' : 'Demo data'}
          </span>
        )}
      </div>

      {loading && <Spinner label="Loading leaderboard..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {data && (
        <>
          <ol className="list-unstyled mb-3 leaderboard">
            {data.rows.map((r) => (
              <li className={`leaderboard-row ${r.isMe ? 'is-me' : ''}`} key={r.id}>
                <span className="leaderboard-rank">{MEDAL[r.rank - 1] || r.rank}</span>
                <div className="flex-grow-1">
                  <div>
                    <strong>{r.name}</strong>
                    {r.isMe && <span className="badge bg-primary ms-2">You</span>}
                    <span className="ms-2" title="Badges">
                      {r.badges.map((b) => (
                        <span key={b} title={b.replace('_', ' ').toLowerCase()}>
                          {BADGE_ICON[b]}
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className="text-muted small">
                    <StarRating value={Number(r.avg)} size="0.9rem" /> {r.avg} ({r.ratings}) · teaches{' '}
                    {r.skillsTaught} skills
                  </div>
                </div>
                <span className="fw-bold text-primary">{r.score} pts</span>
              </li>
            ))}
          </ol>

          <div className="small text-muted mb-2">Your badges</div>
          <div className="d-flex flex-wrap gap-2">
            {data.badges.map((b) => (
              <span
                key={b.key}
                className={`badge-chip ${b.earned ? 'earned' : 'locked'}`}
                title={b.description}
              >
                <span aria-hidden="true">{b.earned ? BADGE_ICON[b.key] : '🔒'}</span> {b.label}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
