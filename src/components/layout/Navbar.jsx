import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, Search, Menu, X } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Categories', href: '/catalogue' },
  { label: 'Sellers', href: '/sellers' },
  { label: 'About', href: '/about' },
]

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { user, profile } = useAuth()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const dashboardLink =
    profile?.role === 'admin' ? '/admin' :
    profile?.role === 'seller' ? '/seller' : '/buyer'

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 shadow-sm'
            : 'bg-white dark:bg-zinc-950'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-extrabold text-xl shrink-0">
            <span className="text-lg">🇮🇳</span>
            <span className="text-zinc-900 dark:text-white">
              Bharat<span className="text-brand-500">Bazaar</span>
            </span>
          </Link>

          {/* Center nav links — hidden on mobile */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(link => (
              <Link
                key={link.label}
                to={link.href}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.href
                    ? 'text-brand-500'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-brand-500 dark:hover:text-brand-400'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search icon */}
            <button
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition hidden sm:inline-flex"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Auth buttons — hidden on mobile (shown in drawer) */}
            {user && profile ? (
              <Link to={dashboardLink} className="btn-primary text-sm hidden sm:inline-flex">
                Dashboard
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Register</Link>
              </div>
            )}

            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMobileOpen(prev => !prev)}
              className="md:hidden p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile slide-down drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950"
            >
              <div className="px-4 py-4 flex flex-col gap-3">
                {NAV_LINKS.map(link => (
                  <Link
                    key={link.label}
                    to={link.href}
                    className={`py-2 text-sm font-medium transition-colors ${
                      location.pathname === link.href
                        ? 'text-brand-500'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2">
                  {user && profile ? (
                    <Link to={dashboardLink} className="btn-primary text-sm text-center">
                      Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link to="/login" className="btn-secondary text-sm text-center">Login</Link>
                      <Link to="/register" className="btn-primary text-sm text-center">Register</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
