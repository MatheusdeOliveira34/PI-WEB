import { Navigate } from 'react-router-dom'
import { isAdmin, isAuthenticated } from '@/auth/session'

export function ProtectedRoute({ children, role }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  if (role === 'admin' && !isAdmin()) {
    return <Navigate to="/agendamentos" replace />
  }

  if (role === 'professor' && isAdmin()) {
    return <Navigate to="/bancas" replace />
  }

  return children
}
