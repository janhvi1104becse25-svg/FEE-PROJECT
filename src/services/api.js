import axios from 'axios'

// Points to the Java backend (see /backend). If it is not running, the app
// falls back to mock data automatically (see services/mockService.js).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 4000
})

export default api
