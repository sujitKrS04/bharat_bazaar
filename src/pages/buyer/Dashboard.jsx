import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, Clock, CheckCircle, IndianRupee, Search, Headphones, Star, ShoppingCart, ArrowRight } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { useCart } from '../../store/cartStore'
import toast from 'react-hot-toast'

const STATUS_BADGE = {
  pending:    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed:  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  processing: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  shipped:    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered:  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  rejected:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

function fmt(num) {
  return new Intl.NumberFormat('en-IN').format(num)
}

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const [qty, setQty] = useState(product.moq || 1)
  const [showQty, setShowQty] = useState(false)
  const navigate = useNavigate()

  function handleAdd() {
    if (!showQty) { setShowQty(true); return }
    addToCart(product, qty)
    setShowQty(false)
  }

  const img = product.images?.[0]
  const discount = product.mrp && product.mrp > product.price
    ? Math.round((1 - product.price / product.mrp) * 100)
    : null

  return (
    <div className="card p-0 overflow-hidden flex flex-col">
      <div
        className="relative h-36 bg-zinc-100 dark:bg-zinc-800 cursor-pointer"
        onClick={() => navigate(`/buyer/product/${product.id}`)}
      >
        {img ? (
          <img src={img} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-zinc-300">📦</div>
        )}
        {discount && (
          <span className="absolute top-2 left-2 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-lg font-semibold">
            {discount}% off
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">{product.categories?.name || 'Product'}</p>
        <p className="text-sm font-semibold text-zinc-900 dark:text-white line-clamp-2 mb-1 leading-tight">{product.name}</p>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-base font-bold text-brand-500">₹{fmt(product.price)}</span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-xs text-zinc-400 line-through">₹{fmt(product.mrp)}</span>
          )}
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">Min. {product.moq} {product.unit || 'units'}</p>
        <div className="mt-auto">
          {showQty ? (
            <div className="flex gap-1">
              <input
                type="number"
                min={product.moq}
                value={qty}
                onChange={e => setQty(Math.max(product.moq, Number(e.target.value)))}
                className="input py-1.5 text-sm w-20"
              />
              <button onClick={handleAdd} className="btn-primary text-xs px-3 py-1.5 rounded-xl">Add</button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-1"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function BuyerDashboard() {
  const { profile, user } = useAuth()
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, spent: 0 })
  const [recentOrders, setRecentOrders] = useState([])
  const [recommended, setRecommended] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function fetchData() {
      try {
        const { data: orders } = await supabase
          .from('orders')
          .select('id, status, total_amount, created_at, stores(name)')
          .eq('buyer_id', user.id)
          .order('created_at', { ascending: false })

        const all = orders || []
        setStats({
          total: all.length,
          pending: all.filter(o => ['pending', 'confirmed', 'processing', 'shipped'].includes(o.status)).length,
          completed: all.filter(o => o.status === 'delivered').length,
          spent: all.filter(o => o.status !== 'cancelled' && o.status !== 'rejected')
                     .reduce((s, o) => s + Number(o.total_amount), 0),
        })
        setRecentOrders(all.slice(0, 5))

        const { data: products } = await supabase
          .from('products')
          .select('*, categories(name), stores(name, city)')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(4)

        setRecommended(products || [])
      } catch (err) {
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  const statCards = [
    { label: 'Total Orders', value: stats.total, icon: <Package className="w-5 h-5" />, color: 'text-brand-500' },
    { label: 'Pending Orders', value: stats.pending, icon: <Clock className="w-5 h-5" />, color: 'text-yellow-500' },
    { label: 'Completed', value: stats.completed, icon: <CheckCircle className="w-5 h-5" />, color: 'text-green-500' },
    { label: 'Total Spent', value: `₹${fmt(Math.round(stats.spent))}`, icon: <IndianRupee className="w-5 h-5" />, color: 'text-blue-500' },
  ]

  return (
    <div className="w-full">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
          Namaste, {profile?.full_name || 'Buyer'}! 🙏
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
          {profile?.company_name ? `${profile.company_name} · ` : ''}{profile?.city || 'Welcome back'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 space-y-3">
              <div className="w-8 h-8 bg-zinc-200 dark:bg-zinc-700 rounded-lg animate-pulse" />
              <div className="h-7 w-20 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
              <div className="h-3 w-24 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
            </div>
          ))
          : statCards.map(s => (
            <div key={s.label} className="card p-5">
              <div className={`${s.color} mb-3`}>{s.icon}</div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{s.value}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{s.label}</div>
            </div>
          ))
        }
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <Link to="/buyer/browse" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition text-center group">
          <div className="w-10 h-10 bg-brand-50 dark:bg-brand-900/20 rounded-xl flex items-center justify-center group-hover:bg-brand-100 transition">
            <Search className="w-5 h-5 text-brand-500" />
          </div>
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Browse Products</span>
        </Link>
        <Link to="/buyer/orders" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition text-center group">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition">
            <Package className="w-5 h-5 text-blue-500" />
          </div>
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Track Orders</span>
        </Link>
        <a href="mailto:support@bharatbazaar.in" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition text-center group">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition">
            <Headphones className="w-5 h-5 text-green-500" />
          </div>
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Contact Support</span>
        </a>
      </div>

      {/* Recent Orders */}
      <div className="card p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-zinc-900 dark:text-white">Recent Orders</h2>
          <Link to="/buyer/orders" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No orders yet.</p>
            <Link to="/buyer/browse" className="btn-primary text-sm mt-3 inline-block">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                  <th className="text-left pb-2 px-1 font-medium">Order ID</th>
                  <th className="text-left pb-2 px-1 font-medium">Seller</th>
                  <th className="text-left pb-2 px-1 font-medium">Date</th>
                  <th className="text-right pb-2 px-1 font-medium">Amount</th>
                  <th className="text-right pb-2 px-1 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td className="py-2.5 px-1 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                      #{order.id.slice(0, 8)}
                    </td>
                    <td className="py-2.5 px-1 text-zinc-700 dark:text-zinc-300">
                      {order.stores?.name || '—'}
                    </td>
                    <td className="py-2.5 px-1 text-zinc-500 dark:text-zinc-400">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-1 text-right font-semibold text-zinc-900 dark:text-white">
                      ₹{fmt(Math.round(order.total_amount))}
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_BADGE[order.status] || STATUS_BADGE.pending}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recommended */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-zinc-900 dark:text-white">Recommended for You</h2>
          <Link to="/buyer/browse" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
            See all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-56 bg-zinc-100 dark:bg-zinc-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : recommended.length === 0 ? (
          <div className="card p-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No products available yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {recommended.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
