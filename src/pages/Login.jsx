import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import InputField from '../components/InputField'
import { useToast } from '../components/Toast'
import useForm from '../hooks/useForm'
import { simulate } from '../services/mockService'
import {
  compose,
  required,
  email,
  minLength,
  MIN_PASSWORD_LENGTH
} from '../utils/validators'

// Turns "aditi.sharma@college.edu" into "Aditi Sharma"
function emailToName(email) {
  const local = email.split('@')[0]
  return local
    .split(/[.\-_]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

const schema = {
  email: compose(required('Email'), email()),
  password: compose(
    required('Password'),
    minLength(MIN_PASSWORD_LENGTH, 'Password')
  )
}

export default function Login() {
  const navigate = useNavigate()
  const toast = useToast()
  const { values, errors, handleChange, handleBlur, handleSubmit } = useForm(
    { email: '', password: '' },
    schema
  )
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

  const onValid = async (form) => {
    setError('')
    setLoading(true)
    try {
      // TODO: replace with real API call once backend is ready
      await simulate(() => {
        // Remember who logged in, so other pages can show this instead
        // of the always-the-same mock user details.
        localStorage.setItem('loggedInName', emailToName(form.email.trim()))
        localStorage.setItem('loggedInEmail', form.email.trim())
      }, 600)
      toast.success(`Welcome back, ${emailToName(form.email.trim()).split(' ')[0]}!`)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
      toast.error('Login failed. Please try again.')
      setLoading(false)
    }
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

          <form onSubmit={handleSubmit(onValid)} noValidate>
            <InputField
              label="College Email"
              type="email"
              name="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              ref={emailInputRef}
              autoComplete="email"
            />

            <InputField
              label="Password"
              type="password"
              name="password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
              autoComplete="current-password"
            />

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
              {loading && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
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
