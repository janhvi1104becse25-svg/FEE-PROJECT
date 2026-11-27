import { useState, useSyncExternalStore } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import { fetchNotifications } from '../services/mockService'
import { getState, markAllRead, markRead, subscribe } from '../services/notificationStore'

export default function Notifications() {
  const { data, loading, error, reload } = useAsync(fetchNotifications)

  return (
    <DashboardLayout>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading notifications...">
        {data && <NotificationList initial={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function NotificationList({ initial }) {
  const toast = useToast()
  const live = useSyncExternalStore(subscribe, getState).live // from the Java backend
  const [local, setLocal] = useState(initial)
  const notifications = [...live, ...local]

  const markAsRead = (n) => {
    // ids from the Java backend are strings ("live-3"); mock ids are numbers
    if (typeof n.id === 'number') setLocal(local.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
    markRead(n.id)
  }

  const markAll = () => {
    setLocal(local.map((n) => ({ ...n, read: true })))
    markAllRead()
    toast.success('All notifications marked as read')
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Notifications</h4>
        <button className="btn btn-sm btn-outline-secondary" onClick={markAll}>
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
            <span>
              {n.text}
              {n.status && (
                <span className={`badge ms-2 ${n.status === 'accepted' ? 'bg-success' : 'bg-secondary'}`}>
                  {n.status}
                </span>
              )}
            </span>
            {!n.read && (
              <button className="btn btn-sm btn-link" onClick={() => markAsRead(n)}>
                Mark as read
              </button>
            )}
          </div>
        ))}
        {notifications.length === 0 && <p className="text-muted p-3 mb-0">No notifications.</p>}
      </div>
    </>
  )
}
