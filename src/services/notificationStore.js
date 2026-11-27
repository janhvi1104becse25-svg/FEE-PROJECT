import { mockNotifications } from '../data/mockData'
import { fetchLiveNotifications } from './mockService'

// A tiny shared store (no library) for notifications that arrive from the
// Java backend while the app is open. Components read it with
// useSyncExternalStore(subscribe, getState).
const SEEN_KEY = 'seenNotificationId'

const readSeen = () => {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0
  } catch {
    return 0
  }
}
const writeSeen = (n) => {
  try {
    localStorage.setItem(SEEN_KEY, String(n))
  } catch {
    /* ignore */
  }
}

let seenId = readSeen() // notifications up to this id were already read
let lastId = 0 // newest id we have fetched
let initialized = false // first poll loads history silently (no toasts)
let inFlight = false

let state = {
  live: [],
  mockUnread: mockNotifications.filter((n) => !n.read).length
}
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const getState = () => state
export const unreadCount = (s) => s.mockUnread + s.live.filter((n) => !n.read).length

export async function pollNotifications(onNew) {
  if (inFlight) return
  inFlight = true
  try {
    const list = await fetchLiveNotifications(lastId)
    if (list.length) {
      lastId = Math.max(lastId, ...list.map((n) => n.id))
      const mapped = list.map((n) => ({
        id: `live-${n.id}`,
        rawId: n.id,
        text: n.text,
        status: n.status,
        createdAt: n.createdAt,
        read: n.id <= seenId
      }))
      state = { ...state, live: [...mapped].reverse().concat(state.live) }
      emit()
      if (initialized && onNew) onNew(mapped.filter((n) => !n.read))
    }
  } finally {
    initialized = true
    inFlight = false
  }
}

export function markRead(id) {
  if (typeof id === 'number') {
    state = { ...state, mockUnread: Math.max(0, state.mockUnread - 1) }
  } else {
    const item = state.live.find((n) => n.id === id)
    if (item) {
      seenId = Math.max(seenId, item.rawId)
      writeSeen(seenId)
    }
    state = { ...state, live: state.live.map((n) => (n.id === id ? { ...n, read: true } : n)) }
  }
  emit()
}

export function markAllRead() {
  seenId = Math.max(seenId, lastId)
  writeSeen(seenId)
  state = { live: state.live.map((n) => ({ ...n, read: true })), mockUnread: 0 }
  emit()
}
