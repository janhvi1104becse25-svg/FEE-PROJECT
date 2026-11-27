import { useState } from 'react'
import { Link } from 'react-router-dom'
import InputField from '../components/InputField'
import { useToast } from '../components/Toast'
import useForm from '../hooks/useForm'
import { simulate } from '../services/mockService'
import { compose, required, email } from '../utils/validators'

const schema = { email: compose(required('Email'), email()) }

export default function ForgotPassword() {
  const toast = useToast()
  const { values, errors, handleChange, handleBlur, handleSubmit } = useForm({ email: '' }, schema)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const onValid = async () => {
    setLoading(true)
    try {
      // TODO: call backend to trigger EmailJS reset email
      await simulate(() => true, 700)
      setSent(true)
      toast.success('Reset link sent. Check your email.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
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
              If an account exists for {values.email}, a reset link has been sent.
            </div>
          ) : (
            <form onSubmit={handleSubmit(onValid)} noValidate>
              <InputField
                label="College Email"
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
              />
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                {loading ? 'Sending...' : 'Send Reset Link'}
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
