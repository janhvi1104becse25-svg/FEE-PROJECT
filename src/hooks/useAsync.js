import { useEffect, useState } from 'react'

// Runs an async function on mount and exposes loading / error / data.
// reload() runs it again (used by the "Try again" button).
export default function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    setState((s) => ({ ...s, loading: true, error: null }))
    asyncFn()
      .then((data) => active && setState({ data, loading: false, error: null }))
      .catch(
        (err) =>
          active &&
          setState({
            data: null,
            loading: false,
            error: err?.message || 'Something went wrong. Please try again.'
          })
      )
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  return { ...state, reload: () => setTick((t) => t + 1) }
}
