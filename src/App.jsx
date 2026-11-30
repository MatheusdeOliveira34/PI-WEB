import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/AppLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { homePath, isAuthenticated } from '@/auth/session'
import { AppointmentsPage } from '@/pages/AppointmentsPage'
import { AvailabilityPage } from '@/pages/AvailabilityPage'
import { BoardsPage } from '@/pages/BoardsPage'
import { LoginPage } from '@/pages/LoginPage'
import { PublicPage } from '@/pages/PublicPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { UsersPage } from '@/pages/UsersPage'

function RedirectHome() {
  return <Navigate to={homePath()} replace />
}

function RedirectUnknown() {
  return <Navigate to={isAuthenticated() ? homePath() : '/login'} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/bancas"
          element={
            <ProtectedRoute role="admin">
              <BoardsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/calendario" element={<Navigate to="/bancas" replace />} />
        <Route
          path="/disponibilidade"
          element={
            <ProtectedRoute role="admin">
              <AvailabilityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute role="admin">
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agendamentos"
          element={
            <ProtectedRoute role="professor">
              <AppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/home" element={<RedirectHome />} />
      </Route>
      <Route path="*" element={<RedirectUnknown />} />
    </Routes>
  )
}

export default App
