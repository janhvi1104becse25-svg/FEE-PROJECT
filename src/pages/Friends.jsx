import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { ConfirmModal } from '../components/Modal'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import { fetchFriends } from '../services/mockService'

export default function Friends() {
  const { data, loading, error, reload } = useAsync(fetchFriends)

  return (
    <DashboardLayout>
      <h4 className="mb-3">Friends</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading friends...">
        {data && <FriendsContent initial={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function FriendsContent({ initial }) {
  const toast = useToast()
  const [tab, setTab] = useState('friends')
  const [friends, setFriends] = useState(initial.friends)
  const [requests, setRequests] = useState(initial.requests)
  const [suggested] = useState(initial.suggested)
  const [sentIds, setSentIds] = useState([])
  const [toRemove, setToRemove] = useState(null)

  const acceptRequest = (req) => {
    setFriends([...friends, { id: req.id, name: req.name, branch: req.branch }])
    setRequests(requests.filter((r) => r.id !== req.id))
    toast.success(`You are now friends with ${req.name}`)
  }

  const rejectRequest = (req) => {
    setRequests(requests.filter((r) => r.id !== req.id))
    toast.info(`Request from ${req.name} declined`)
  }

  const confirmRemoveFriend = () => {
    setFriends(friends.filter((f) => f.id !== toRemove.id))
    toast.success(`${toRemove.name} removed from friends`)
    setToRemove(null)
  }

  const sendRequest = (student) => {
    setSentIds([...sentIds, student.id])
    toast.success(`Friend request sent to ${student.name}`)
  }

  return (
    <>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'friends' ? 'active' : ''}`}
            onClick={() => setTab('friends')}
          >
            My Friends ({friends.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'requests' ? 'active' : ''}`}
            onClick={() => setTab('requests')}
          >
            Requests ({requests.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'suggested' ? 'active' : ''}`}
            onClick={() => setTab('suggested')}
          >
            Suggested
          </button>
        </li>
      </ul>

      {tab === 'friends' && (
        <div className="row g-3">
          {friends.map((f) => (
            <div className="col-md-4" key={f.id}>
              <div className="card stat-card p-3 d-flex flex-row justify-content-between align-items-center">
                <div>
                  <div>{f.name}</div>
                  <div className="text-muted small">{f.branch}</div>
                </div>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setToRemove(f)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          {friends.length === 0 && <p className="text-muted">No friends yet.</p>}
        </div>
      )}

      {tab === 'requests' && (
        <div className="row g-3">
          {requests.map((r) => (
            <div className="col-md-4" key={r.id}>
              <div className="card stat-card p-3">
                <div>{r.name}</div>
                <div className="text-muted small mb-2">
                  {r.branch} · Sem {r.semester}
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => acceptRequest(r)}
                  >
                    Accept
                  </button>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => rejectRequest(r)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
          {requests.length === 0 && <p className="text-muted">No pending requests.</p>}
        </div>
      )}

      {tab === 'suggested' && (
        <div className="row g-3">
          {suggested.map((s) => (
            <div className="col-md-4" key={s.id}>
              <div className="card stat-card p-3">
                <div>{s.name}</div>
                <div className="text-muted small mb-2">
                  {s.branch} · Sem {s.semester}
                </div>
                <button
                  className="btn btn-sm btn-outline-primary"
                  disabled={sentIds.includes(s.id)}
                  onClick={() => sendRequest(s)}
                >
                  {sentIds.includes(s.id) ? 'Request Sent' : 'Add Friend'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        show={Boolean(toRemove)}
        title="Remove friend?"
        message={toRemove ? `Remove ${toRemove.name} from your friends?` : ''}
        confirmLabel="Remove"
        onConfirm={confirmRemoveFriend}
        onCancel={() => setToRemove(null)}
      />
    </>
  )
}
