import { Navigate } from 'react-router-dom'
import { isAuthenticated } from '@/auth/session'

export function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  return children
}
