import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { mockExchanges } from '../data/mockData'

export default function Exchanges() {
  const [tab, setTab] = useState('incoming')
  const [data, setData] = useState(mockExchanges)
  const [reviewingId, setReviewingId] = useState(null)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')

  const acceptRequest = (id) => {
    const req = data.incoming.find((r) => r.id === id)
    setData({
      ...data,
      incoming: data.incoming.filter((r) => r.id !== id),
      active: [
        ...data.active,
        { id: req.id, with: req.from, skill: req.skill, role: 'Teaching' }
      ]
    })
  }

  const rejectRequest = (id) => {
    setData({ ...data, incoming: data.incoming.filter((r) => r.id !== id) })
  }

  const completeExchange = (id) => {
    const ex = data.active.find((e) => e.id === id)
    setData({
      ...data,
      active: data.active.filter((e) => e.id !== id),
      completed: [...data.completed, { ...ex, reviewed: false }]
    })
  }

  const submitReview = (id) => {
    setData({
      ...data,
      completed: data.completed.map((e) =>
        e.id === id ? { ...e, reviewed: true } : e
      )
    })
    setReviewingId(null)
    setReviewText('')
    setRating(5)
  }

  return (
    <DashboardLayout>
      <h4 className="mb-3">Skill Exchanges</h4>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'incoming' ? 'active' : ''}`}
            onClick={() => setTab('incoming')}
          >
            Incoming ({data.incoming.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'active' ? 'active' : ''}`}
            onClick={() => setTab('active')}
          >
            Active ({data.active.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'completed' ? 'active' : ''}`}
            onClick={() => setTab('completed')}
          >
            Completed ({data.completed.length})
          </button>
        </li>
      </ul>

      {tab === 'incoming' &&
        data.incoming.map((r) => (
          <div className="card stat-card p-3 mb-2" key={r.id}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{r.from}</strong> wants to learn{' '}
                <strong>{r.skill}</strong> from you
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => acceptRequest(r.id)}
                >
                  Accept
                </button>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => rejectRequest(r.id)}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      {tab === 'incoming' && data.incoming.length === 0 && (
        <p className="text-muted">No incoming requests.</p>
      )}

      {tab === 'active' &&
        data.active.map((e) => (
          <div className="card stat-card p-3 mb-2" key={e.id}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{e.skill}</strong> with {e.with} ({e.role})
              </div>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => completeExchange(e.id)}
              >
                Mark Complete
              </button>
            </div>
          </div>
        ))}
      {tab === 'active' && data.active.length === 0 && (
        <p className="text-muted">No active exchanges.</p>
      )}

      {tab === 'completed' &&
        data.completed.map((e) => (
          <div className="card stat-card p-3 mb-2" key={e.id}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{e.skill}</strong> with {e.with} ({e.role})
              </div>
              {e.reviewed ? (
                <span className="badge bg-success">Reviewed</span>
              ) : reviewingId === e.id ? (
                <div style={{ minWidth: '260px' }}>
                  <select
                    className="form-select form-select-sm mb-2"
                    value={rating}
                    onChange={(ev) => setRating(Number(ev.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-control form-control-sm mb-2"
                    placeholder="Write a short review..."
                    value={reviewText}
                    onChange={(ev) => setReviewText(ev.target.value)}
                  />
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => submitReview(e.id)}
                  >
                    Submit Review
                  </button>
                </div>
              ) : (
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setReviewingId(e.id)}
                >
                  Leave Review
                </button>
              )}
            </div>
          </div>
        ))}
      {tab === 'completed' && data.completed.length === 0 && (
        <p className="text-muted">No completed exchanges yet.</p>
      )}
    </DashboardLayout>
  )
}
