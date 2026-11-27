import { Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import PageState from '../components/PageState'
import useAsync from '../hooks/useAsync'
import { fetchProfile } from '../services/mockService'
import { getDisplayName, getDisplayEmail, getInitials } from '../utils/authUser'

export default function Profile() {
  const { data: mockUser, loading, error, reload } = useAsync(fetchProfile)
  const name = getDisplayName()
  const email = getDisplayEmail()

  return (
    <DashboardLayout>
      <div className="d-flex justify-content-between align-items-start mb-4">
        <h4>My Profile</h4>
        <Link to="/profile/edit" className="btn btn-outline-primary btn-sm">
          Edit Profile
        </Link>
      </div>

      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading profile...">
        {mockUser && (
          <>
      <div className="card stat-card p-4 mb-4">
        <div className="d-flex gap-3 align-items-center mb-3">
          <div className="avatar-fallback">{getInitials(name)}</div>
          <div>
            <h5 className="mb-1">{name}</h5>
            <div className="text-muted small">
              {mockUser.rollNumber} · {mockUser.branch} · Sem {mockUser.semester}
            </div>
            <div className="text-muted small">{email}</div>
          </div>
        </div>
        <p className="mb-0">{mockUser.aboutMe}</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card stat-card accent-indigo p-3 h-100">
            <h6 className="mb-3">Skills I Can Teach</h6>
            {mockUser.teachSkills.map((skill) => (
              <div key={skill.id} className="d-flex justify-content-between mb-2">
                <span>{skill.name}</span>
                <span className="badge bg-primary">{skill.level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card stat-card accent-amber p-3 h-100">
            <h6 className="mb-3">Skills I Want to Learn</h6>
            {mockUser.learnSkills.map((skill) => (
              <div key={skill.id} className="d-flex justify-content-between mb-2">
                <span>{skill.name}</span>
                <span className="badge bg-secondary">{skill.level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card stat-card accent-green p-3">
        <h6 className="mb-3">Achievement Badges</h6>
        <div className="d-flex flex-wrap gap-2">
          {mockUser.badges.map((badge) => (
            <span key={badge.id} className="badge bg-warning text-dark">
              {badge.label}
            </span>
          ))}
        </div>
      </div>
          </>
        )}
      </PageState>
    </DashboardLayout>
  )
}
