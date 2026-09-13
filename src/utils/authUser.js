import { mockUser } from '../data/mockData'

// Central place that decides "who is logged in right now".
// Login.jsx saves the name here; every page that needs to show
// the current user's name should import getDisplayName() from
// this file instead of using mockUser.name directly.
export function getDisplayName() {
  return localStorage.getItem('loggedInName') || mockUser.name
}

// Same idea as getDisplayName -- shows the email typed at Login
// instead of the always-the-same mock user's email.
export function getDisplayEmail() {
  return localStorage.getItem('loggedInEmail') || mockUser.collegeEmail
}

export function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0].toUpperCase())
    .join('')
}
