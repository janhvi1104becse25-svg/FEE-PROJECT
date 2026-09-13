import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import Discover from './pages/Discover'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import MySkills from './pages/MySkills'
import BrowseSkills from './pages/BrowseSkills'
import Friends from './pages/Friends'
import Chat from './pages/Chat'
import Exchanges from './pages/Exchanges'
import Notifications from './pages/Notifications'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/discover" element={<Discover />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/profile/edit" element={<EditProfile />} />
      <Route path="/skills" element={<MySkills />} />
      <Route path="/browse-skills" element={<BrowseSkills />} />
      <Route path="/friends" element={<Friends />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/exchanges" element={<Exchanges />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
