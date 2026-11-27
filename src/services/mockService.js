import {
  mockUser,
  mockStudents,
  mockNotifications,
  mockFriends,
  mockFriendRequests,
  mockSuggestedStudents,
  mockConversations,
  mockExchanges,
  mockAllSkills,
  mockAdminUsers,
  mockAdminStats
} from '../data/mockData'
import api from './api'

// Data layer. Each call first tries the Java backend (/backend, port 8080).
// If the backend is not running, it falls back to the built-in mock data, so
// the app works either way. Every call is async (like a real API) so pages can
// show loading + error states. When the Express/MySQL backend is ready,
// replace the bodies of these functions with axios calls from ./api.js.
//
// Demo tip: open any page with  ?error=1  (e.g. /browse-skills?error=1)
// to force every call to fail and see the error UI + "Try again" button.

const DELAY = 600
const SENT_KEY = 'skillExchangeSentRequests'

function shouldFail() {
  try {
    return new URLSearchParams(window.location.search).get('error') === '1'
  } catch {
    return false
  }
}

export function simulate(getter, delay = DELAY) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail()) {
        reject(new Error('Could not reach the server. Please check your connection and try again.'))
        return
      }
      try {
        resolve(getter())
      } catch (err) {
        reject(err)
      }
    }, delay)
  })
}

// ---------- Java backend with automatic fallback ----------
let backendDownUntil = 0 // after a failed connection, skip the backend for 10 s

async function tryBackend(call, fallback) {
  if (shouldFail() || Date.now() < backendDownUntil) return fallback()
  try {
    const res = await call()
    return res.data
  } catch (err) {
    if (err.response) {
      // The backend answered with an error (400 validation, 409 duplicate...)
      throw new Error(err.response.data?.error || 'Server error. Please try again.')
    }
    backendDownUntil = Date.now() + 10000 // not reachable -> use mock data
    return fallback()
  }
}

export async function checkBackend() {
  if (shouldFail()) return false
  try {
    const res = await api.get('/health', { timeout: 1500 })
    backendDownUntil = 0
    return res.data?.status === 'ok'
  } catch {
    return false
  }
}

// ---------- sent exchange requests (persisted in localStorage) ----------
function readSent() {
  try {
    return JSON.parse(localStorage.getItem(SENT_KEY)) || []
  } catch {
    return []
  }
}

function writeSent(list) {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: requests just won't persist */
  }
}

export const getSentRequests = () =>
  tryBackend(() => api.get('/requests'), () => simulate(readSent, 300))

export const sendExchangeRequest = (payload) =>
  tryBackend(
    () => api.post('/requests', payload),
    () =>
      simulate(() => {
        const list = readSent()
        if (list.some((r) => r.skillId === payload.skillId)) {
          throw new Error('You have already requested this skill.')
        }
        const request = {
          id: Date.now(),
          status: 'pending',
          sentAt: new Date().toISOString(),
          ...payload
        }
        writeSent([request, ...list])
        return request
      }, 800)
  )

export const cancelExchangeRequest = (id) =>
  tryBackend(
    () => api.delete(`/requests/${id}`),
    () =>
      simulate(() => {
        writeSent(readSent().filter((r) => r.id !== id))
        return id
      }, 500)
  )

// ---------- live notifications (polled from the Java backend) ----------
export async function fetchLiveNotifications(afterId) {
  if (shouldFail() || Date.now() < backendDownUntil) return []
  try {
    const res = await api.get('/notifications', { params: { after: afterId } })
    return res.data
  } catch {
    return []
  }
}

// ---------- Smart Match ----------
function localMatches() {
  // Simple client-side version used when the Java backend is offline.
  const wanted = mockUser.learnSkills.map((s) => s.name.toLowerCase())
  const wantedCategories = new Set(
    mockAllSkills.filter((s) => wanted.includes(s.name.toLowerCase())).map((s) => s.category)
  )
  const requested = new Set(readSent().map((r) => r.skillId))
  return mockAllSkills
    .filter((s) => s.teacherId !== 1 && !requested.has(s.id))
    .map((s) => {
      const exact = wanted.includes(s.name.toLowerCase())
      const related = !exact && wantedCategories.has(s.category)
      return {
        skillId: s.id,
        name: s.name,
        category: s.category,
        level: s.level,
        teacher: s.teacher,
        score: exact ? 60 : related ? 25 : 0,
        reasons: exact
          ? [`You want to learn ${s.name}`]
          : related
            ? [`Same area as a skill you want (${s.category})`]
            : []
      }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}

export async function fetchMatches() {
  let source = 'java'
  const matches = await tryBackend(
    () => api.get('/matches', { params: { limit: 4 } }),
    () => {
      source = 'demo'
      return simulate(localMatches, 500)
    }
  )
  return { source, matches }
}

// ---------- Search suggestions (Java: TreeMap prefix lookup) ----------
function localSuggestions(q) {
  const t = q.trim().toLowerCase()
  if (!t) return []
  const seen = new Map()
  mockAllSkills.forEach((s) => {
    ;[[s.name, 'Skill'], [s.category, 'Category'], [s.teacher, 'Teacher']].forEach(([text, kind]) => {
      if (!seen.has(text.toLowerCase())) seen.set(text.toLowerCase(), { text, kind })
    })
  })
  const all = [...seen.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  const prefix = all.filter(([k]) => k.startsWith(t))
  const word = all.filter(([k]) => !k.startsWith(t) && k.split(/[\s/&.-]+/).some((w) => w.startsWith(t)))
  return [...prefix, ...word].map(([, v]) => v).slice(0, 6)
}

export const fetchSuggestions = (q) =>
  tryBackend(
    () => api.get('/suggest', { params: { q, limit: 6 } }),
    () => localSuggestions(q)
  )

// ---------- Ratings, badges and leaderboard (Java: Rating, Badge enum, PriorityQueue) ----------
const BADGE_INFO = [
  ['FIRST_STEP', 'First Step', 'Send your first exchange request'],
  ['LEARNER', 'Active Learner', 'Get 2 requests accepted by teachers'],
  ['REVIEWER', 'Reviewer', 'Rate a teacher after an exchange'],
  ['MENTOR', 'Mentor', 'Teach 3 or more skills'],
  ['TOP_RATED', 'Top Rated', 'Average rating of 4.5+ from at least 3 reviews'],
  ['CROWD_FAVOURITE', 'Crowd Favourite', 'Receive 5 or more ratings']
]

function localBadges() {
  const sent = readSent()
  const earned = {
    FIRST_STEP: sent.length >= 1,
    LEARNER: sent.filter((r) => r.status === 'accepted').length >= 2,
    REVIEWER: sent.some((r) => r.rating > 0),
    MENTOR: mockUser.teachSkills.length >= 3
  }
  return BADGE_INFO.map(([key, label, description]) => ({ key, label, description, earned: Boolean(earned[key]) }))
}

function localLeaderboard() {
  const rows = mockStudents.map((st) => ({
    id: st.id,
    name: st.name,
    branch: st.branch,
    avg: st.rating.toFixed(1),
    ratings: 3,
    skillsTaught: st.teaches.length,
    score: st.teaches.length * 10 + 15 + Math.round(st.rating * 10),
    badges: [],
    isMe: false
  }))
  rows.push({
    id: 1,
    name: mockUser.name,
    branch: mockUser.branch,
    avg: '4.5',
    ratings: 2,
    skillsTaught: mockUser.teachSkills.length,
    score: mockUser.teachSkills.length * 10 + 10 + 45,
    badges: [],
    isMe: true
  })
  return rows
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((r, i) => ({ ...r, rank: i + 1 }))
}

export async function fetchLeaderboardData() {
  let source = 'java'
  const fallback = (fn) => () => {
    source = 'demo'
    return simulate(fn, 400)
  }
  const [rows, badges] = await Promise.all([
    tryBackend(() => api.get('/leaderboard', { params: { limit: 5 } }), fallback(localLeaderboard)),
    tryBackend(() => api.get('/badges'), fallback(localBadges))
  ])
  return { source, rows, badges }
}

export const submitRating = (payload) =>
  tryBackend(
    () => api.post('/ratings', payload),
    () =>
      simulate(() => {
        const list = readSent()
        const req = list.find((r) => r.id === payload.requestId)
        if (!req || req.status !== 'accepted') throw new Error('You can rate a teacher only after they accept')
        if (req.rating > 0) throw new Error('You have already rated this exchange.')
        writeSent(list.map((r) => (r.id === req.id ? { ...r, rating: Number(payload.stars) } : r)))
        return { rating: { ...payload }, newBadges: [] }
      }, 500)
  )

// ---------- page data ----------
export const fetchDashboard = async () => {
  const sent = await getSentRequests()
  return {
    stats: mockUser.stats,
    sent,
    activity: [
      'Completed a React.js exchange with Rohan Verma',
      'Added a new skill: UI Design',
      'Received a 5-star review from Karan Mehta'
    ]
  }
}

export const fetchProfile = () => simulate(() => mockUser)
export const fetchEditProfile = () => simulate(() => mockUser)
export const fetchMySkills = () => simulate(() => mockUser.teachSkills)
export const fetchStudents = () => simulate(() => mockStudents)
export const fetchNotifications = () => simulate(() => mockNotifications)
export const fetchConversations = () => simulate(() => mockConversations)
export const fetchAdmin = () =>
  simulate(() => ({ users: mockAdminUsers, stats: mockAdminStats }))

export const fetchFriends = () =>
  simulate(() => ({
    friends: mockFriends,
    requests: mockFriendRequests,
    suggested: mockSuggestedStudents
  }))

export const fetchExchanges = async () => {
  const sent = await getSentRequests()
  return { exchanges: mockExchanges, sent }
}

export const fetchBrowseSkills = async () => {
  const [skills, sent] = await Promise.all([
    tryBackend(
      () => api.get('/skills'),
      () => simulate(() => ({ items: mockAllSkills }))
    ),
    getSentRequests()
  ])
  return { skills: skills.items, mySkills: mockUser.teachSkills, sent }
}
