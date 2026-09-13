import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function DashboardLayout({ children }) {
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
