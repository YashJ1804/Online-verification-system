import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function roleHome(role) {
  if (role === 'admin') return '/admin/dashboard'
  if (role === 'inspector') return '/inspector/dashboard'
  return '/applicant/dashboard'
}

export default function ProtectedRoute({ allowedRole }) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return <Outlet />
}
