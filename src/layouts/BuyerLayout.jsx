import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import {
  LayoutDashboard, Search, ShoppingCart, Package, Star, User,
  LogOut, Sun, Moon, Menu, X, ChevronRight, Home,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useCart } from '../store/cartStore'

const NAV = [
  { to: '/buyer', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/buyer/browse', icon: Search, label: 'Browse Products' },
  { to: '/buyer/cart', icon: ShoppingCart, label: 'Cart' },
  { to: '/buyer/orders', icon: Package, label: 'My Orders' },
  { to: '/buyer/reviews', icon: Star, label: 'Reviews' },
  { to: '/buyer/profile', icon: User, label: 'Profile' },
]

const BOTTOM_TABS = [
  { to: '/buyer', icon: Home, label: 'Home', end: true },
  { to: '/buyer/browse', icon: Search, label: 'Catalogue' },
  { to: '/buyer/cart', icon: ShoppingCart, label: 'Cart' },
  { to: '/buyer/orders', icon: Package, label: 'Orders' },
  { to: '/buyer/profile', icon: User, label: 'Profile' },
]

const BREADCRUMB_MAP = {
  '/buyer': 'Dashboard',
  '/buyer/browse': 'Browse Products',
  '/buyer/cart': 'Cart',
  '/buyer/orders': 'My Orders',
  '/buyer/reviews': 'Reviews',
  '/buyer/profile': 'Profile',
  '/buyer/checkout': 'Checkout',
  '/buyer/product': 'Product Detail',
}

function Breadcrumb() {
  const location = useLocation()
  const path = location.pathname
  const parts = path.split('/').filter(Boolean)

  const crumbs = [{ label: 'Home', to: '/buyer' }]
  if (parts.length > 1) {
    const key = '/' + parts.slice(0, 2).join('/')
    const label = BREADCRUMB_MAP[key]
    if (label && key !== '/buyer') {
      crumbs.push({ label, to: key })
    }
    if (parts.length > 2) {
      crumbs.push({ label: parts[2], to: null })
    }
  }

  if (crumbs.length <= 1) return null

  return (
    <nav className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 mb-5">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="w-3 h-3" />}
          {c.to ? (
            <Link to={c.to} className="hover:text-brand-500 transition capitalize">
              {c.label}
            </Link>
          ) : (
            <span className="text-zinc-700 dark:text-zinc-300 capitalize">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

function SidebarContent({ onClose }) {
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { getItemCount } = useCart()
  const navigate = useNavigate()
  const cartCount = getItemCount()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <aside className="flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-zinc-100 dark:border-zinc-800 w-64 p-4">
      {/* Brand */}
      <div className="flex items-center gap-2 px-2 mb-6">
        <span className="text-xl">🏪</span>
        <span className="font-bold text-lg text-zinc-900 dark:text-white">
          Bharat<span className="text-brand-500">Bazaar</span>
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition lg:hidden"
          >
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        )}
      </div>

      {/* User Avatar Card */}
      <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-green-50 dark:bg-green-900/20 mb-5">
        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center text-green-700 dark:text-green-400 font-bold text-base shrink-0">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt="avatar"
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            profile?.full_name?.[0]?.toUpperCase() || 'B'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
            {profile?.full_name || 'Buyer'}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {profile?.company_name || profile?.city || ''}
          </div>
        </div>
        <span className="shrink-0 text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
          Buyer
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            {label}
            {label === 'Cart' && cartCount > 0 && (
              <span className="ml-auto text-xs bg-brand-500 text-white rounded-full px-1.5 py-0.5 leading-none font-semibold">
                {cartCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-4 space-y-1">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  )
}

export default function BuyerLayout() {
  const [open, setOpen] = useState(false)
  const { getItemCount } = useCart()
  const cartCount = getItemCount()

  return (
    <div className="flex h-screen bg-surface-light dark:bg-surface-dark overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col h-full shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile overlay sidebar */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="flex flex-col h-full shrink-0">
            <SidebarContent onClose={() => setOpen(false)} />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 h-14 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <button
            onClick={() => setOpen(v => !v)}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <Menu className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </button>
          <span className="font-bold text-zinc-900 dark:text-white">
            Bharat<span className="text-brand-500">Bazaar</span>
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 pb-20 lg:pb-6">
          <Breadcrumb />
          <Outlet />
        </main>

        {/* Mobile bottom tab bar */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex">
          {BOTTOM_TABS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors relative ${
                  isActive
                    ? 'text-brand-500'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`
              }
            >
              <span className="relative">
                <Icon className="w-5 h-5" />
                {label === 'Cart' && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-brand-500 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
