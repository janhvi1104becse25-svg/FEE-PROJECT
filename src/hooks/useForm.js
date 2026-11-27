import { useMemo, useState } from 'react'
import { validateAll } from '../utils/validators'

// Form state + validation in one place.
//  - errors show for a field after it is blurred OR after a submit attempt
//  - handleSubmit(fn) only calls fn(values) when everything is valid
export default function useForm(initialValues, schema) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const allErrors = useMemo(() => validateAll(schema, values), [schema, values])

  const errors = {}
  Object.keys(allErrors).forEach((field) => {
    if (touched[field] || submitted) errors[field] = allErrors[field]
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched((t) => ({ ...t, [name]: true }))
  }

  const handleSubmit = (onValid) => (e) => {
    e.preventDefault()
    setSubmitted(true)
    const firstInvalid = Object.keys(allErrors)[0]
    if (firstInvalid) {
      e.target.elements?.[firstInvalid]?.focus()
      return
    }
    onValid(values)
  }

  const reset = (next = initialValues) => {
    setValues(next)
    setTouched({})
    setSubmitted(false)
  }

  return { values, setValues, errors, handleChange, handleBlur, handleSubmit, reset }
}
