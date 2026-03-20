import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Store, Package, ShoppingCart,
  Tag, Settings, LogOut, Sun, Moon, Menu, X, Bell
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'

const NAV = [
  { to: '/admin', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: <Users className="w-5 h-5" />, label: 'Users' },
  { to: '/admin/sellers', icon: <Store className="w-5 h-5" />, label: 'Sellers' },
  { to: '/admin/products', icon: <Package className="w-5 h-5" />, label: 'Products' },
  { to: '/admin/orders', icon: <ShoppingCart className="w-5 h-5" />, label: 'Orders' },
  { to: '/admin/categories', icon: <Tag className="w-5 h-5" />, label: 'Categories' },
  { to: '/admin/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
]

function SidebarContent({ onClose }) {
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <aside className="flex flex-col h-full w-64 bg-white dark:bg-zinc-900 border-r border-zinc-100 dark:border-zinc-800">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
        <span className="text-xl">🏪</span>
        <span className="font-bold text-lg text-zinc-900 dark:text-white">
          Bharat<span className="text-brand-500">Bazaar</span>
        </span>
        <span className="ml-auto text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
          Admin
        </span>
        {onClose && (
          <button onClick={onClose} className="ml-2 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 lg:hidden">
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-zinc-100 dark:border-zinc-800 p-3 space-y-1 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 text-sm font-bold shrink-0">
            {profile?.full_name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-zinc-900 dark:text-white truncate">
              {profile?.full_name || 'Admin'}
            </div>
            <div className="text-xs text-zinc-400 truncate">Administrator</div>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            onClick={handleSignOut}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}

export default function AdminLayout() {
  const { profile } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-screen bg-surface-light dark:bg-surface-dark overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col h-full shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile sidebar overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <SidebarContent onClose={() => setOpen(false)} />
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top header */}
        <header className="flex items-center gap-3 px-4 lg:px-6 h-16 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <button
            onClick={() => setOpen(v => !v)}
            className="lg:hidden p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <Menu className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </button>

          <div className="hidden lg:block">
            <span className="font-semibold text-zinc-900 dark:text-white">BharatBazaar Admin</span>
          </div>
          <div className="lg:hidden font-semibold text-zinc-900 dark:text-white">BharatBazaar</div>

          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
              <Bell className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 text-xs font-bold">
                {profile?.full_name?.[0]?.toUpperCase() || 'A'}
              </div>
              <span className="font-medium text-zinc-900 dark:text-white truncate max-w-[120px]">
                {profile?.full_name || 'Admin'}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
