import { getDisplayName, getInitials } from '../utils/authUser'

export default function Navbar() {
  const name = getDisplayName()

  return (
    <nav className="navbar navbar-light bg-white border-bottom px-4">
      <span className="navbar-brand mb-0 h5">Dashboard</span>
      <div className="d-flex align-items-center gap-2">
        <div className="avatar-fallback small avatar-glow">{getInitials(name)}</div>
        <span>{name}</span>
      </div>
    </nav>
  )
}
