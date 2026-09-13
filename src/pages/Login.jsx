import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

// Turns "aditi.sharma@college.edu" into "Aditi Sharma"
function emailToName(email) {
  const local = email.split('@')[0]
  return local
    .split(/[.\-_]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const emailInputRef = useRef(null)

  // Direct DOM manipulation: set the browser tab title and move
  // keyboard focus into the email field as soon as this page loads,
  // instead of leaving the user to click into it themselves.
  useEffect(() => {
    document.title = 'Login - Skill Exchange'
    if (emailInputRef.current) {
      emailInputRef.current.focus()
    }
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!form.email || !form.password) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    // TODO: replace with real API call once backend is ready
    setTimeout(() => {
      // Remember who logged in, so other pages can show this instead
      // of the always-the-same mock user details.
      localStorage.setItem('loggedInName', emailToName(form.email))
      localStorage.setItem('loggedInEmail', form.email)
      setLoading(false)
      navigate('/dashboard')
    }, 600)
  }

  return (
    <div className="auth-page login-page">
      <div className="login-page-overlay"></div>
      <div className="card auth-card auth-card-glass shadow-sm">
        <div className="card-body p-4">
          <div className="avatar-fallback mx-auto mb-2">SE</div>
          <h3 className="auth-brand mb-1">Skill Exchange</h3>
          <p className="text-center text-muted small mb-4">Login to your account</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">College Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={form.email}
                onChange={handleChange}
                ref={emailInputRef}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <div className="d-flex justify-content-between mb-3">
              <Link to="/forgot-password" className="small">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
