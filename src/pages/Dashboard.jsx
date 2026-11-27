import { Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import PageState from '../components/PageState'
import Leaderboard from '../components/Leaderboard'
import SmartMatches from '../components/SmartMatches'
import useAsync from '../hooks/useAsync'
import { fetchDashboard } from '../services/mockService'
import { getDisplayName } from '../utils/authUser'

export default function Dashboard() {
  const { data, loading, error, reload } = useAsync(fetchDashboard)
  const firstName = getDisplayName().split(' ')[0]

  return (
    <DashboardLayout>
      <h4 className="mb-4">Welcome back, {firstName}</h4>

      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading dashboard...">
        {data && (
          <>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="card stat-card accent-indigo p-3">
                  <div className="text-muted small">Friends</div>
                  <div className="fs-3">{data.stats.friends}</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card stat-card accent-green p-3">
                  <div className="text-muted small">Completed Exchanges</div>
                  <div className="fs-3">{data.stats.completedExchanges}</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card stat-card accent-amber p-3">
                  <div className="text-muted small">Average Rating</div>
                  <div className="fs-3">{data.stats.averageRating} / 5</div>
                </div>
              </div>
            </div>

            <SmartMatches />

            <Leaderboard />

            <div className="card stat-card p-3">
              <h6 className="mb-3">Recent Activity</h6>
              <ul className="list-unstyled mb-0">
                {data.sent.slice(0, 3).map((r) => (
                  <li className="mb-2" key={r.id}>
                    Requested <strong>{r.skillName}</strong> from {r.teacher}{' '}
                    <span
                      className={`badge text-capitalize ${
                        r.status === 'accepted' ? 'bg-success' : r.status === 'declined' ? 'bg-secondary' : 'bg-warning text-dark'
                      }`}
                    >
                      {r.status}
                    </span>{' '}
                    <Link to="/exchanges" className="small">(view)</Link>
                  </li>
                ))}
                {data.activity.map((text) => (
                  <li className="mb-2" key={text}>{text}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </PageState>
    </DashboardLayout>
  )
}
