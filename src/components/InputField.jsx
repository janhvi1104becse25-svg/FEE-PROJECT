import { forwardRef, useId } from 'react'

// Reusable form field: label + control + error text underneath.
//   as = 'input' (default) | 'textarea' | 'select'
// For select, pass <option>s as children.
const InputField = forwardRef(function InputField(
  { label, name, as = 'input', error, helpText, className = '', children, small = false, ...rest },
  ref
) {
  const id = useId()
  const errorId = `${id}-error`
  const Control = as
  const baseClass = as === 'select' ? 'form-select' : 'form-control'
  const sizeClass = small ? (as === 'select' ? 'form-select-sm' : 'form-control-sm') : ''

  return (
    <div className={`field-group ${className || 'mb-1'}`}>
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
        </label>
      )}
      <Control
        id={id}
        ref={ref}
        name={name}
        className={`${baseClass} ${sizeClass} ${error ? 'is-invalid' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        {children}
      </Control>
      {/* Space is always reserved here so showing an error never shifts the
          layout (which could make a click on "Submit" miss its target). */}
      <div className="field-feedback">
        {error ? (
          <div id={errorId} className="invalid-feedback d-block" role="alert">
            {error}
          </div>
        ) : (
          helpText && <div className="form-text mt-1">{helpText}</div>
        )}
      </div>
    </div>
  )
})

export default InputField
