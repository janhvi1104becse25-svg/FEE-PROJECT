import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

// Generic modal (uses Bootstrap's modal CSS, no Bootstrap JS needed).
// Closes on Esc, backdrop click or the X button (unless `busy`).
export default function Modal({ show, title, onClose, children, footer, size, busy = false }) {
  const titleId = useId()
  const dialogRef = useRef(null)

  // Keep the latest handlers in a ref so the effect below only re-runs when
  // the modal opens/closes (not on every parent render).
  const latest = useRef({ onClose, busy })
  latest.current = { onClose, busy }

  useEffect(() => {
    if (!show) return undefined
    const previouslyFocused = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape' && !latest.current.busy) latest.current.onClose()
    }
    document.addEventListener('keydown', onKey)

    // move focus inside the dialog (first field, else the dialog itself)
    const target = dialogRef.current?.querySelector('input, textarea, select')
    ;(target || dialogRef.current)?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus?.()
    }
  }, [show])

  if (!show) return null

  return createPortal(
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex="-1"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !busy) onClose()
        }}
      >
        <div className={`modal-dialog modal-dialog-centered ${size === 'lg' ? 'modal-lg' : ''}`}>
          <div className="modal-content" ref={dialogRef} tabIndex="-1">
            <div className="modal-header">
              <h5 className="modal-title" id={titleId}>{title}</h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
                disabled={busy}
              />
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
    </>,
    document.body
  )
}

// Ready-made "Are you sure?" dialog (replaces window.confirm).
export function ConfirmModal({
  show,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  variant = 'danger',
  busy = false,
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      show={show}
      title={title}
      onClose={onCancel}
      busy={busy}
      footer={
        <>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={`btn btn-${variant}`} onClick={onConfirm} disabled={busy}>
            {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="mb-0">{message}</p>
    </Modal>
  )
}
