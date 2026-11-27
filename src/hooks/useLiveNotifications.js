import { useEffect } from 'react'
import { useToast } from '../components/Toast'
import { pollNotifications } from '../services/notificationStore'

// Polls the Java backend every 4 s. When a teacher replies to a request,
// a toast pops up on whatever page the user is on.
export default function useLiveNotifications() {
  const toast = useToast()

  useEffect(() => {
    const tick = () =>
      pollNotifications((items) =>
        items.forEach((n) => (n.status === 'declined' ? toast.error(n.text, 7000) : toast.success(n.text, 7000)))
      )
    tick()
    const id = setInterval(tick, 4000)
    return () => clearInterval(id)
  }, [toast])
}
