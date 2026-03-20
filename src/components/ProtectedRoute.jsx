import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ROLE_HOME = {
  admin: '/admin',
  seller: '/seller',
  buyer: '/buyer',
}

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-zinc-500 dark:text-zinc-400 text-sm">Loading…</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!profile) {
    // Profile still loading
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (allowedRole && profile.role !== allowedRole) {
    // Wrong role — send them to their correct home
    if (ROLE_HOME[profile.role]) {
      return <Navigate to={ROLE_HOME[profile.role]} replace />
    }
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
