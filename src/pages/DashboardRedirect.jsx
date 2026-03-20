import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ROLE_HOME = {
  admin: '/admin',
  seller: '/seller',
  buyer: '/buyer',
}

export default function DashboardRedirect() {
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (loading) return
    if (!user) {
      navigate('/login', { replace: true })
      return
    }
    if (profile) {
      navigate(ROLE_HOME[profile.role] || '/unauthorized', { replace: true })
    } else {
      // Authenticated but no profile row found — sign out to avoid a stuck state
      navigate('/login', { replace: true })
    }
  }, [user, profile, loading, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-zinc-500 dark:text-zinc-400 text-sm">Redirecting…</span>
      </div>
    </div>
  )
}
