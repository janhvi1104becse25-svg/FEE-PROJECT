import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    // TODO: call backend to trigger EmailJS reset email
    setSent(true)
  }

  return (
    <div className="auth-page">
      <div className="card auth-card shadow-sm">
        <div className="card-body p-4">
          <div className="avatar-fallback mx-auto mb-2">SE</div>
          <h3 className="auth-brand mb-1">Skill Exchange</h3>
          <p className="text-center text-muted small mb-4">Reset your password</p>

          {sent ? (
            <div className="alert alert-success">
              If an account exists for {email}, a reset link has been sent.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">College Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Send Reset Link
              </button>
            </form>
          )}

          <p className="text-center mt-3 mb-0">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
