import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { mockAdminUsers, mockAdminStats } from '../data/mockData'

export default function AdminDashboard() {
  const [users, setUsers] = useState(mockAdminUsers)

  const toggleSuspend = (id) => {
    setUsers(
      users.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      )
    )
  }

  const deleteUser = (id) => {
    setUsers(users.filter((u) => u.id !== id))
  }

  return (
    <DashboardLayout>
      <h4 className="mb-4">Admin Dashboard</h4>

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
                    onClick={() => toggleSuspend(u.id)}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => deleteUser(u.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  )
}
