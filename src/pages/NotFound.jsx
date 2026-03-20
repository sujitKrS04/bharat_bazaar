import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function NotFound() {
  const { profile } = useAuth()

  const homeLink = profile?.role === 'admin'
    ? '/admin'
    : profile?.role === 'seller'
    ? '/seller'
    : profile?.role === 'buyer'
    ? '/buyer'
    : '/'

  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark flex flex-col items-center justify-center px-4 text-center">
      {/* Big 404 */}
      <div className="relative mb-8">
        <div className="text-[8rem] sm:text-[10rem] font-black text-zinc-100 dark:text-zinc-800 leading-none select-none">
          404
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-5xl sm:text-6xl">
          🤔
        </div>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-3">
        Yeh page toh nahi mila!
      </h1>
      <p className="text-zinc-500 dark:text-zinc-400 text-base sm:text-lg mb-2">
        Jaise market mein sab kuch milta hai, yeh page nahi mila. 😅
      </p>
      <p className="text-zinc-400 dark:text-zinc-500 text-sm mb-8 max-w-sm">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track!
      </p>

      {/* India-themed decoration */}
      <div className="flex items-center gap-3 mb-8 text-2xl">
        <span title="Chai">☕</span>
        <span title="Namaste">🙏</span>
        <span className="text-brand-500 font-bold text-lg">BharatBazaar</span>
        <span title="India flag">🇮🇳</span>
        <span title="Shop">🏪</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link
          to={homeLink}
          className="btn-primary px-6 py-3 text-sm font-medium"
        >
          🏠 Go Home
        </Link>
        <Link
          to="/buyer/browse"
          className="btn-secondary px-6 py-3 text-sm font-medium"
        >
          🛍️ Browse Products
        </Link>
      </div>

      <p className="text-zinc-300 dark:text-zinc-700 text-xs mt-12">
        Error 404 — Page Not Found
      </p>
    </div>
  )
}
