import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { mockNotifications } from '../data/mockData'

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications)

  const markAsRead = (id) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  return (
    <DashboardLayout>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Notifications</h4>
        <button className="btn btn-sm btn-outline-secondary" onClick={markAllRead}>
          Mark all as read
        </button>
      </div>

      <div className="card stat-card">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 border-bottom d-flex justify-content-between align-items-center ${
              n.read ? '' : 'bg-light'
            }`}
          >
            <span>{n.text}</span>
            {!n.read && (
              <button
                className="btn btn-sm btn-link"
                onClick={() => markAsRead(n.id)}
              >
                Mark as read
              </button>
            )}
          </div>
        ))}
        {notifications.length === 0 && (
          <p className="text-muted p-3 mb-0">No notifications.</p>
        )}
      </div>
    </DashboardLayout>
  )
}
