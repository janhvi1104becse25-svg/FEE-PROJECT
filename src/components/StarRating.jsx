import { useState } from 'react'

// Display-only stars (value) or a clickable picker (onChange).
export default function StarRating({ value = 0, onChange, size = '1.1rem', label = 'Rating' }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  const interactive = typeof onChange === 'function'

  return (
    <span
      className="star-rating"
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={interactive ? label : `${value} out of 5 stars`}
      style={{ fontSize: size }}
    >
      {[1, 2, 3, 4, 5].map((n) =>
        interactive ? (
          <button
            type="button"
            key={n}
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={`star-btn ${n <= shown ? 'on' : ''}`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(n)}
          >
            ★
          </button>
        ) : (
          <span key={n} className={`star-btn ${n <= Math.round(value) ? 'on' : ''}`} aria-hidden="true">
            ★
          </span>
        )
      )}
    </span>
  )
}
