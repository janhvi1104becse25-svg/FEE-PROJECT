import axios from 'axios'

// Point this to the Express backend once it's ready.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
})

export default api
