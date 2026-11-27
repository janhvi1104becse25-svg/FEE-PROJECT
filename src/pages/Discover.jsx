import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import useDebounce from '../hooks/useDebounce'
import { fetchStudents } from '../services/mockService'

export default function Discover() {
  const [query, setQuery] = useState('')
  const [sentIds, setSentIds] = useState([])
  const debouncedQuery = useDebounce(query, 300)
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(fetchStudents)

  const addFriend = (student) => {
    setSentIds((ids) => [...ids, student.id])
    toast.success(`Friend request sent to ${student.name}`)
  }

  const filtered = (data || []).filter((s) =>
    (s.name + s.teaches.join(' ')).toLowerCase().includes(debouncedQuery.trim().toLowerCase())
  )

  return (
    <DashboardLayout>
      <h4 className="mb-3">Discover Students</h4>

      <input
        className="form-control mb-4"
        placeholder="Search by name or skill..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Finding students...">
      <div className="row g-3">
        {filtered.map((student) => (
          <div className="col-md-4" key={student.id}>
            <div className="card stat-card p-3">
              <h6>{student.name}</h6>
              <div className="text-muted small mb-2">
                {student.branch} · Sem {student.semester}
              </div>
              <div className="mb-2">
                {student.teaches.map((skill) => (
                  <span key={skill} className="badge bg-primary me-1">
                    {skill}
                  </span>
                ))}
              </div>
              <div className="small mb-2">⭐ {student.rating}</div>
              <button
                className="btn btn-outline-primary btn-sm"
                disabled={sentIds.includes(student.id)}
                onClick={() => addFriend(student)}
              >
                {sentIds.includes(student.id) ? 'Request Sent' : 'Add Friend'}
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="text-muted">No students match your search.</p>
        )}
      </div>
      </PageState>
    </DashboardLayout>
  )
}
