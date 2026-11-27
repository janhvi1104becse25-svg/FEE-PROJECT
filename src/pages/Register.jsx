import { useState } from 'react'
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
  maxLength,
  pattern,
  matchesField,
  MIN_PASSWORD_LENGTH
} from '../utils/validators'

const schema = {
  name: compose(
    required('Full name'),
    minLength(2, 'Full name'),
    maxLength(50, 'Full name'),
    pattern(/^[A-Za-z][A-Za-z .'-]*$/, 'Name can only contain letters and spaces')
  ),
  rollNumber: compose(
    required('Roll number'),
    pattern(/^[A-Za-z0-9]{5,15}$/, 'Roll number must be 5-15 letters/numbers, no spaces')
  ),
  email: compose(required('Email'), email()),
  password: compose(
    required('Password'),
    minLength(MIN_PASSWORD_LENGTH, 'Password'),
    pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must contain at least one letter and one number')
  ),
  confirmPassword: compose(
    required('Confirm password'),
    matchesField('password', 'Passwords do not match')
  )
}

export default function Register() {
  const navigate = useNavigate()
  const toast = useToast()
  const { values, errors, handleChange, handleBlur, handleSubmit } = useForm(
    { name: '', rollNumber: '', email: '', password: '', confirmPassword: '' },
    schema
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onValid = async () => {
    setError('')
    setLoading(true)
    try {
      // TODO: replace with real API call once backend is ready
      await simulate(() => true, 700)
      toast.success('Account created! Please log in.')
      navigate('/login')
    } catch (err) {
      setError(err.message)
      toast.error('Registration failed. Please try again.')
      setLoading(false)
    }
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errors[name]
  })

  return (
    <div className="auth-page">
      <div className="card auth-card shadow-sm">
        <div className="card-body p-4">
          <div className="avatar-fallback mx-auto mb-2">SE</div>
          <h3 className="auth-brand mb-1">Skill Exchange</h3>
          <p className="text-center text-muted small mb-4">Create your account</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit(onValid)} noValidate>
            <InputField label="Full Name" autoComplete="name" {...fieldProps('name')} />
            <InputField label="Roll Number" {...fieldProps('rollNumber')} />
            <InputField label="College Email" type="email" autoComplete="email" {...fieldProps('email')} />
            <InputField
              label="Password"
              type="password"
              autoComplete="new-password"
              helpText={`At least ${MIN_PASSWORD_LENGTH} characters, with a letter and a number`}
              {...fieldProps('password')}
            />
            <InputField
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              {...fieldProps('confirmPassword')}
            />

            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
