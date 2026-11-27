import Sidebar from './Sidebar'
import Navbar from './Navbar'
import useLiveNotifications from '../hooks/useLiveNotifications'

export default function DashboardLayout({ children }) {
  useLiveNotifications() // live toasts from the Java backend on every page

  return (
    <div className="d-flex">
      <aside style={{ width: '240px' }}>
        <Sidebar />
      </aside>
      <div className="flex-grow-1">
        <Navbar />
        <main className="p-4 page-fade">{children}</main>
      </div>
    </div>
  )
}
