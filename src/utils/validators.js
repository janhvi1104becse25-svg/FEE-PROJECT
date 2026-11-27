// Small, reusable validation rules.
// Every rule is a function (value, allValues) => 'error message' or ''.
// Combine rules with compose(); the first failing rule wins.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_PASSWORD_LENGTH = 6

const isEmpty = (v) => String(v ?? '').trim() === ''

export const required = (label = 'This field') => (v) =>
  isEmpty(v) ? `${label} is required` : ''

export const email = () => (v) =>
  isEmpty(v) || EMAIL_RE.test(String(v).trim())
    ? ''
    : 'Enter a valid email (e.g. name@college.edu)'

export const minLength = (n, label = 'This field') => (v) =>
  isEmpty(v) || String(v).trim().length >= n
    ? ''
    : `${label} must be at least ${n} characters`

export const maxLength = (n, label = 'This field') => (v) =>
  String(v ?? '').trim().length <= n
    ? ''
    : `${label} must be at most ${n} characters`

export const pattern = (re, message) => (v) =>
  isEmpty(v) || re.test(String(v).trim()) ? '' : message

export const matchesField = (otherField, message) => (v, values) =>
  isEmpty(v) || v === values[otherField] ? '' : message

export const numberBetween = (min, max, label = 'Value') => (v) => {
  if (isEmpty(v)) return ''
  const n = Number(v)
  return Number.isInteger(n) && n >= min && n <= max
    ? ''
    : `${label} must be a whole number between ${min} and ${max}`
}

export const notIn = (list, message) => (v) =>
  isEmpty(v) ||
  !list.some((item) => String(item).trim().toLowerCase() === String(v).trim().toLowerCase())
    ? ''
    : message

export const compose = (...rules) => (v, values) => {
  for (const rule of rules) {
    const err = rule(v, values)
    if (err) return err
  }
  return ''
}

// schema = { fieldName: rule }  ->  { fieldName: 'error' } (only failing fields)
export function validateAll(schema, values) {
  const errors = {}
  Object.keys(schema).forEach((field) => {
    const err = schema[field](values[field], values)
    if (err) errors[field] = err
  })
  return errors
}
