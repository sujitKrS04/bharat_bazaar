import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, PlusSquare, ShoppingBag, Store,
  User, LogOut, Sun, Moon, Menu, X, AlertCircle,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { supabase } from '../lib/supabase'

const ALL_NAV = [
  { to: '/seller',             icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard',     end: true,  needsApproval: true  },
  { to: '/seller/products',    icon: <Package className="w-5 h-5" />,         label: 'My Products',   end: false, needsApproval: true  },
  { to: '/seller/add-product', icon: <PlusSquare className="w-5 h-5" />,      label: 'Add Product',   end: false, needsApproval: true  },
  { to: '/seller/orders',      icon: <ShoppingBag className="w-5 h-5" />,     label: 'Orders',        end: false, needsApproval: true  },
  { to: '/seller/store',       icon: <Store className="w-5 h-5" />,           label: 'Store Profile', end: false, needsApproval: false },
  { to: '/seller/account',     icon: <User className="w-5 h-5" />,            label: 'My Account',    end: false, needsApproval: false },
]

function Sidebar({ profile, isApproved, theme, toggleTheme, onSignOut }) {
  return (
    <aside className="flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-zinc-100 dark:border-zinc-800 w-64 p-4">
      <div className="flex items-center gap-2 px-2 mb-8">
        <span className="text-xl">🏪</span>
        <span className="font-bold text-lg text-zinc-900 dark:text-white">Bharat<span className="text-brand-500">Bazaar</span></span>
        <span className="ml-auto text-xs bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 px-2 py-0.5 rounded-full font-medium">Seller</span>
      </div>

      <nav className="flex-1 space-y-1">
        {ALL_NAV.map(item => {
          const disabled = item.needsApproval && !isApproved
          return disabled ? (
            <div
              key={item.to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-300 dark:text-zinc-600 cursor-not-allowed select-none"
              title="Available after approval"
            >
              {item.icon}
              {item.label}
              <span className="ml-auto text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded-full">locked</span>
            </div>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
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
          )
        })}
      </nav>

      <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 text-sm font-bold">
            {profile?.full_name?.[0] || 'S'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-zinc-900 dark:text-white truncate">{profile?.full_name || 'Seller'}</div>
            <div className="text-xs text-zinc-400 truncate">{profile?.company_name || ''}</div>
          </div>
        </div>
        <div className="flex gap-2 px-1">
          <button onClick={toggleTheme} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button onClick={onSignOut} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}

export default function SellerLayout() {
  const { profile, user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [store, setStore] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase.from('stores').select('id, is_approved').eq('seller_id', user.id).maybeSingle()
      .then(({ data }) => setStore(data))
  }, [user])

  const isApproved = store?.is_approved ?? true  // optimistic while loading

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  const sidebarProps = { profile, isApproved, theme, toggleTheme, onSignOut: handleSignOut }

  return (
    <div className="flex h-screen bg-surface-light dark:bg-surface-dark overflow-hidden">
      <div className="hidden lg:flex flex-col h-full">
        <Sidebar {...sidebarProps} />
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="flex flex-col h-full">
            <Sidebar {...sidebarProps} />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 px-4 h-16 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
          <button onClick={() => setOpen(v => !v)} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-bold text-zinc-900 dark:text-white">BharatBazaar</span>
        </header>

        {store !== null && !isApproved && (
          <div className="flex items-center gap-3 px-6 py-3 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Awaiting Admin Approval</p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Your store is under review. You can update your Store Profile and Account while waiting. Admin approves within 24–48 hours.
              </p>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet context={{ store, isApproved }} />
        </main>
      </div>
    </div>
  )
}
