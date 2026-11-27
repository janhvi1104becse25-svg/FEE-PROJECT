import { useEffect, useState } from 'react'
import { getDisplayName, getInitials } from '../utils/authUser'
import { checkBackend } from '../services/mockService'

export default function Navbar() {
  const name = getDisplayName()
  const [online, setOnline] = useState(null) // null = checking

  // Shows whether the Java backend is reachable (re-checked every 8 s).
  useEffect(() => {
    let active = true
    const check = () => checkBackend().then((ok) => active && setOnline(ok))
    check()
    const id = setInterval(check, 8000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [])

  return (
    <nav className="navbar navbar-light bg-white border-bottom px-4">
      <span className="navbar-brand mb-0 h5">Dashboard</span>
      <div className="d-flex align-items-center gap-3">
        <span
          className={`badge rounded-pill ${online ? 'bg-success' : 'bg-secondary'}`}
          title={online ? 'Connected to the Java backend on port 8080' : 'Backend not running: using built-in demo data'}
        >
          ● {online === null ? 'Connecting...' : online ? 'Java API online' : 'Demo mode'}
        </span>
        <div className="d-flex align-items-center gap-2">
          <div className="avatar-fallback small avatar-glow">{getInitials(name)}</div>
          <span>{name}</span>
        </div>
      </div>
    </nav>
  )
}
