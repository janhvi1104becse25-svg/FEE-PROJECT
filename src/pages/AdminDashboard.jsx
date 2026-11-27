import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { ConfirmModal } from '../components/Modal'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import { fetchAdmin } from '../services/mockService'

export default function AdminDashboard() {
  const { data, loading, error, reload } = useAsync(fetchAdmin)

  return (
    <DashboardLayout>
      <h4 className="mb-4">Admin Dashboard</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading admin data...">
        {data && <AdminContent initialUsers={data.users} mockAdminStats={data.stats} />}
      </PageState>
    </DashboardLayout>
  )
}

function AdminContent({ initialUsers, mockAdminStats }) {
  const toast = useToast()
  const [users, setUsers] = useState(initialUsers)
  const [toDelete, setToDelete] = useState(null)

  const toggleSuspend = (user) => {
    const id = user.id
    toast.success(
      user.status === 'active' ? `${user.name} suspended` : `${user.name} reactivated`
    )
    setUsers(
      users.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      )
    )
  }

  const confirmDelete = () => {
    setUsers(users.filter((u) => u.id !== toDelete.id))
    toast.success(`${toDelete.name} deleted`)
    setToDelete(null)
  }

  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card stat-card p-3">
            <div className="text-muted small">Total Users</div>
            <div className="fs-4">{mockAdminStats.totalUsers}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card stat-card p-3">
            <div className="text-muted small">Active Exchanges</div>
            <div className="fs-4">{mockAdminStats.activeExchanges}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card stat-card p-3">
            <div className="text-muted small">Completed Exchanges</div>
            <div className="fs-4">{mockAdminStats.completedExchanges}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card stat-card p-3">
            <div className="text-muted small">Open Reports</div>
            <div className="fs-4">{mockAdminStats.reportsOpen}</div>
          </div>
        </div>
      </div>

      <div className="card stat-card p-3">
        <h6 className="mb-3">Users</h6>
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span
                    className={`badge ${
                      u.status === 'active' ? 'bg-success' : 'bg-secondary'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="text-end">
                  <button
                    className="btn btn-sm btn-outline-secondary me-2"
                    onClick={() => toggleSuspend(u)}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setToDelete(u)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete user?"
        message={toDelete ? `Permanently delete ${toDelete.name} (${toDelete.email})?` : ''}
        confirmLabel="Delete user"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
