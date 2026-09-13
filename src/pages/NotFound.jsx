import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container text-center py-5">
      <h1>404</h1>
      <p>Page not found.</p>
      <Link to="/login">Go to Login</Link>
    </div>
  )
}
