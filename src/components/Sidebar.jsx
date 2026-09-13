import { NavLink } from 'react-router-dom'
import { mockNotifications } from '../data/mockData'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/profile', label: 'My Profile' },
  { to: '/skills', label: 'My Skills' },
  { to: '/browse-skills', label: 'Browse Skills' },
  { to: '/discover', label: 'Discover Students' },
  { to: '/friends', label: 'Friends' },
  { to: '/chat', label: 'Chat' },
  { to: '/exchanges', label: 'Exchanges' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/admin', label: 'Admin' }
]

const unreadCount = mockNotifications.filter((n) => !n.read).length

export default function Sidebar() {
  return (
    <div className="sidebar p-3">
      <h5 className="brand-gradient-text mb-4">Skill Exchange</h5>
      <nav className="d-flex flex-column gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <span>{link.label}</span>
            {link.to === '/notifications' && unreadCount > 0 && (
              <span className="sidebar-badge">{unreadCount}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
