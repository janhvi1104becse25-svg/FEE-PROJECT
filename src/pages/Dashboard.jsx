import DashboardLayout from '../components/DashboardLayout'
import { mockUser } from '../data/mockData'
import { getDisplayName } from '../utils/authUser'

export default function Dashboard() {
  const { stats } = mockUser
  const firstName = getDisplayName().split(' ')[0]

  return (
    <DashboardLayout>
      <h4 className="mb-4">Welcome back, {firstName}</h4>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card stat-card accent-indigo p-3">
            <div className="text-muted small">Friends</div>
            <div className="fs-3">{stats.friends}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card accent-green p-3">
            <div className="text-muted small">Completed Exchanges</div>
            <div className="fs-3">{stats.completedExchanges}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card accent-amber p-3">
            <div className="text-muted small">Average Rating</div>
            <div className="fs-3">{stats.averageRating} / 5</div>
          </div>
        </div>
      </div>

      <div className="card stat-card p-3">
        <h6 className="mb-3">Recent Activity</h6>
        <ul className="list-unstyled mb-0">
          <li className="mb-2">Completed a React.js exchange with Rohan Verma</li>
          <li className="mb-2">Added a new skill: UI Design</li>
          <li>Received a 5-star review from Karan Mehta</li>
        </ul>
      </div>
    </DashboardLayout>
  )
}
