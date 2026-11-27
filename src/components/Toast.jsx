import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// Toast notifications (replaces alert()).
//   const toast = useToast()
//   toast.success('Saved!')   toast.error('Failed')   toast.info('FYI')
const ToastContext = createContext(null)
let counter = 0

const STYLE = { success: 'success', error: 'danger', info: 'primary' }
const ICON = { success: '✓', error: '!', info: 'i' }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    (message, type = 'info', duration = 3500) => {
      const id = ++counter
      setToasts((list) => [...list.slice(-3), { id, message, type }])
      if (duration) setTimeout(() => remove(id), duration)
      return id
    },
    [remove]
  )

  const api = useMemo(
    () => ({
      show,
      remove,
      success: (m, d) => show(m, 'success', d),
      error: (m, d) => show(m, 'error', d ?? 5000),
      info: (m, d) => show(m, 'info', d)
    }),
    [show, remove]
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="toast-container position-fixed top-0 end-0 p-3 app-toast-container"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast show align-items-center border-0 text-bg-${STYLE[t.type]} app-toast`}
            role={t.type === 'error' ? 'alert' : 'status'}
          >
            <div className="d-flex">
              <div className="toast-body d-flex align-items-center gap-2">
                <span className="app-toast-icon" aria-hidden="true">{ICON[t.type]}</span>
                <span>{t.message}</span>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() => remove(t.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
