import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, ShoppingBag, Package, ArrowRight,
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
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

const PIE_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#f97316',
  shipped: '#8b5cf6', delivered: '#22c55e', cancelled: '#ef4444', rejected: '#dc2626',
}

function fmt(n) {
  return new Intl.NumberFormat('en-IN').format(Math.round(n || 0))
}

function getLast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push({
      date: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      revenue: 0,
    })
  }
  return days
}

const Skeleton = ({ className }) => (
  <div className={`bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse ${className}`} />
)

export default function SellerDashboard() {
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [store, setStore] = useState(null)
  const [stats, setStats] = useState({
    totalProducts: 0, activeListings: 0,
    pendingOrders: 0, totalRevenue: 0,
    monthRevenue: 0, totalReviews: 0,
  })
  const [revenueData, setRevenueData] = useState(getLast7Days())
  const [statusData, setStatusData] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [topProducts, setTopProducts] = useState([])

  useEffect(() => {
    if (!user) return
    fetchDashboard()
  }, [user])

  async function fetchDashboard() {
    setLoading(true)
    try {
      const { data: storeData } = await supabase
        .from('stores').select('id, name').eq('seller_id', user.id).maybeSingle()
      setStore(storeData)
      const storeId = storeData?.id

      const { data: products } = await supabase
        .from('products').select('id, is_active').eq('seller_id', user.id)
      const allProds = products || []

      let ordersQuery = supabase
        .from('orders')
        .select('id, status, total_amount, created_at, profiles!orders_buyer_id_fkey(full_name, city)')
        .order('created_at', { ascending: false })
      if (storeId) ordersQuery = ordersQuery.eq('store_id', storeId)
      else ordersQuery = ordersQuery.eq('seller_id', user.id)
      const { data: orders } = await ordersQuery
      const allOrders = orders || []

      const { count: reviewCount } = await supabase
        .from('reviews').select('id', { count: 'exact', head: true }).eq('seller_id', user.id)

      const now = new Date()
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
      const revenue = allOrders
        .filter(o => !['cancelled', 'rejected'].includes(o.status))
        .reduce((s, o) => s + Number(o.total_amount), 0)
      const monthRevenue = allOrders
        .filter(o => !['cancelled', 'rejected'].includes(o.status) && o.created_at >= monthStart)
        .reduce((s, o) => s + Number(o.total_amount), 0)

      setStats({
        totalProducts: allProds.length,
        activeListings: allProds.filter(p => p.is_active).length,
        pendingOrders: allOrders.filter(o => o.status === 'pending').length,
        totalRevenue: revenue,
        monthRevenue,
        totalReviews: reviewCount || 0,
      })

      const days = getLast7Days()
      allOrders
        .filter(o => !['cancelled', 'rejected'].includes(o.status))
        .forEach(o => {
          const day = o.created_at?.split('T')[0]
          const d = days.find(x => x.date === day)
          if (d) d.revenue += Number(o.total_amount)
        })
      setRevenueData([...days])

      const statusCount = {}
      allOrders.forEach(o => { statusCount[o.status] = (statusCount[o.status] || 0) + 1 })
      setStatusData(Object.entries(statusCount).map(([name, value]) => ({ name, value })))
      setRecentOrders(allOrders.slice(0, 5))

      if (storeId) {
        const { data: items } = await supabase
          .from('order_items')
          .select('product_id, quantity, products(name, images, price), orders!inner(store_id)')
          .eq('orders.store_id', storeId)
        const agg = {}
        ;(items || []).forEach(item => {
          if (!item.products) return
          if (!agg[item.product_id]) {
            agg[item.product_id] = { ...item.products, count: 0, product_id: item.product_id }
          }
          agg[item.product_id].count += 1
        })
        setTopProducts(Object.values(agg).sort((a, b) => b.count - a.count).slice(0, 3))
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Products',  value: stats.totalProducts,           icon: '📦', color: 'text-brand-500',  bg: 'bg-brand-50 dark:bg-brand-900/20'   },
    { label: 'Active Listings', value: stats.activeListings,          icon: '✅', color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-900/20'   },
    { label: 'Pending Orders',  value: stats.pendingOrders,           icon: '⏳', color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { label: 'Total Revenue',   value: `₹${fmt(stats.totalRevenue)}`, icon: '💰', color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-900/20'     },
    { label: 'This Month',      value: `₹${fmt(stats.monthRevenue)}`, icon: '📈', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Total Reviews',   value: stats.totalReviews,            icon: '⭐', color: 'text-amber-500',  bg: 'bg-amber-50 dark:bg-amber-900/20'   },
  ]

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
          Welcome back, {profile?.full_name || 'Seller'} 👋
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {store?.name ? `${store.name} · ` : ''}Here's how your store is doing
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="card p-4">
            <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
            {loading
              ? <Skeleton className="h-7 w-16 mb-1" />
              : <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>}
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-tight">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-500" /> Revenue — Last 7 Days
          </h2>
          {loading ? <Skeleton className="h-52 w-full" /> : (
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
                <Tooltip formatter={v => [`₹${fmt(v)}`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2.5} dot={{ r: 3, fill: '#f97316' }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-brand-500" /> Orders by Status
          </h2>
          {loading ? <Skeleton className="h-52 w-full" /> : statusData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-zinc-400">No orders yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="45%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={PIE_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Legend formatter={v => <span style={{ fontSize: 10, textTransform: 'capitalize' }}>{v}</span>} />
                <Tooltip formatter={(v, n) => [v, n.charAt(0).toUpperCase() + n.slice(1)]} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-zinc-900 dark:text-white">Recent Orders</h2>
            <Link to="/seller/orders" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-10" />)}</div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
              <p className="text-sm text-zinc-400">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                    <th className="text-left pb-2 font-medium">Order ID</th>
                    <th className="text-left pb-2 font-medium">Buyer</th>
                    <th className="text-left pb-2 font-medium">Date</th>
                    <th className="text-right pb-2 font-medium">Amount</th>
                    <th className="text-right pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
                  {recentOrders.map(order => (
                    <tr key={order.id}>
                      <td className="py-2.5 font-mono text-xs text-zinc-500">#{order.id.slice(0,8)}</td>
                      <td className="py-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                        {order.profiles?.full_name || '—'}
                        {order.profiles?.city && <span className="text-zinc-400"> · {order.profiles.city}</span>}
                      </td>
                      <td className="py-2.5 text-xs text-zinc-500">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}
                      </td>
                      <td className="py-2.5 text-right text-xs font-semibold text-zinc-900 dark:text-white">₹{fmt(order.total_amount)}</td>
                      <td className="py-2.5 text-right">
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

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-zinc-900 dark:text-white">Top Products</h2>
            <Link to="/seller/products" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
              All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>
          ) : topProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
              <p className="text-xs text-zinc-400 mb-2">No order data yet</p>
              <Link to="/seller/add-product" className="text-xs text-brand-500 hover:underline">Add your first product</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={p.product_id} className="flex items-center gap-3">
                  <span className="text-base font-bold text-zinc-300 dark:text-zinc-600 w-5 shrink-0 text-center">{i+1}</span>
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0">
                    {p.images?.[0]
                      ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-lg">📦</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{p.name}</p>
                    <p className="text-xs text-zinc-400">{p.count} orders · ₹{fmt(p.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/seller/add-product', icon: '➕', label: 'Add Product', color: 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400' },
          { to: '/seller/orders',      icon: '🛒', label: 'View Orders', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'     },
          { to: '/seller/products',    icon: '📦', label: 'My Products', color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'  },
          { to: '/seller/store',       icon: '🏪', label: 'Edit Store',  color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' },
        ].map(a => (
          <Link key={a.to} to={a.to} className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition text-center">
            <div className={`w-10 h-10 ${a.color} rounded-xl flex items-center justify-center text-xl`}>{a.icon}</div>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
