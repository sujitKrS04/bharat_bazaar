import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Users, Store, Package, ShoppingCart, TrendingUp, Clock } from 'lucide-react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

// ── helpers ────────────────────────────────────────────────────────────────
function fmtINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}
function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
function getLast6Months() {
  const months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    months.push({ year: d.getFullYear(), month: d.getMonth(), label: d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }) })
  }
  return months
}
function getLast30Days() {
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

// ── skeleton helpers ────────────────────────────────────────────────────────
function StatSkeleton() {
  return (
    <div className="card p-5 space-y-3">
      <div className="w-8 h-8 bg-zinc-200 dark:bg-zinc-700 rounded-lg animate-pulse" />
      <div className="h-7 w-24 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
      <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
    </div>
  )
}
function ChartSkeleton({ height = 250 }) {
  return (
    <div className={`bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse`} style={{ height }} />
  )
}

const STATUS_COLORS = {
  pending: '#f97316',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#06b6d4',
  delivered: '#22c55e',
  cancelled: '#ef4444',
}

export default function AdminDashboard() {
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)
  const [charts, setCharts] = useState(null)
  const [activity, setActivity] = useState({ orders: [], users: [] })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // ── KPI counts ────────────────────────────────────────────────────────
      const [
        { count: totalUsers },
        { count: totalSellers },
        { count: pendingApprovals },
        { count: totalProducts },
        { count: totalOrders },
        { data: gmvData },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'seller'),
        supabase.from('stores').select('*', { count: 'exact', head: true }).eq('is_approved', false),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount'),
      ])

      const gmv = (gmvData || []).reduce((s, r) => s + Number(r.total_amount || 0), 0)

      setStats({ totalUsers, totalSellers, pendingApprovals, totalProducts, totalOrders, gmv })

      // ── Monthly data for last 6 months ───────────────────────────────────
      const months = getLast6Months()
      const sixMonthsAgo = new Date()
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
      sixMonthsAgo.setDate(1)

      const { data: monthlyOrders } = await supabase
        .from('orders')
        .select('created_at, total_amount')
        .gte('created_at', sixMonthsAgo.toISOString())

      const monthlyData = months.map(m => {
        const rows = (monthlyOrders || []).filter(o => {
          const d = new Date(o.created_at)
          return d.getFullYear() === m.year && d.getMonth() === m.month
        })
        return {
          name: m.label,
          orders: rows.length,
          revenue: rows.reduce((s, r) => s + Number(r.total_amount || 0), 0),
        }
      })

      // ── Orders by status ─────────────────────────────────────────────────
      const { data: allOrders } = await supabase.from('orders').select('status')
      const statusMap = {}
      ;(allOrders || []).forEach(o => { statusMap[o.status] = (statusMap[o.status] || 0) + 1 })
      const statusData = Object.entries(statusMap).map(([name, value]) => ({ name, value }))

      // ── Top 5 categories by order volume ─────────────────────────────────
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('product_id, quantity, products(category_id, categories(name))')
      const catMap = {}
      ;(orderItems || []).forEach(item => {
        const catName = item.products?.categories?.name || 'Unknown'
        catMap[catName] = (catMap[catName] || 0) + (item.quantity || 1)
      })
      const topCategories = Object.entries(catMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, orders]) => ({ name, orders }))

      // ── Signups per day (last 30 days) ───────────────────────────────────
      const days = getLast30Days()
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
      const { data: recentProfiles } = await supabase
        .from('profiles')
        .select('created_at')
        .gte('created_at', thirtyDaysAgo.toISOString())

      const signupData = days.map(day => {
        const count = (recentProfiles || []).filter(p => p.created_at?.slice(0, 10) === day).length
        return { date: day.slice(5), signups: count }
      })

      setCharts({ monthlyData, statusData, topCategories, signupData })

      // ── Recent activity ──────────────────────────────────────────────────
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('id, total_amount, status, created_at, profiles!orders_buyer_id_fkey(full_name)')
        .order('created_at', { ascending: false })
        .limit(10)

      const { data: recentUsers } = await supabase
        .from('profiles')
        .select('id, full_name, role, city, created_at')
        .order('created_at', { ascending: false })
        .limit(5)

      setActivity({ orders: recentOrders || [], users: recentUsers || [] })
    } catch (e) {
      console.error(e)
      setError(e.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-zinc-500 dark:text-zinc-400">❌ {error}</p>
        <button onClick={load} className="btn-secondary text-sm">Retry</button>
      </div>
    )
  }

  const KPI_CARDS = stats ? [
    { label: 'Total Users', value: stats.totalUsers?.toLocaleString() ?? '—', icon: <Users className="w-5 h-5" />, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Sellers', value: stats.totalSellers?.toLocaleString() ?? '—', icon: <Store className="w-5 h-5" />, color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-900/20' },
    { label: 'Pending Approvals', value: stats.pendingApprovals?.toLocaleString() ?? '—', icon: <Clock className="w-5 h-5" />, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Total Products', value: stats.totalProducts?.toLocaleString() ?? '—', icon: <Package className="w-5 h-5" />, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Total Orders', value: stats.totalOrders?.toLocaleString() ?? '—', icon: <ShoppingCart className="w-5 h-5" />, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Platform GMV', value: fmtINR(stats.gmv), icon: <TrendingUp className="w-5 h-5" />, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' },
  ] : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
          Welcome back, {profile?.full_name || 'Admin'} 👋
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
          Here's what's happening on BharatBazaar today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <StatSkeleton key={i} />)
          : KPI_CARDS.map(card => (
            <div key={card.label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center mb-3`}>
                {card.icon}
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{card.value}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{card.label}</div>
            </div>
          ))
        }
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly orders + revenue */}
        <div className="card p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Monthly Orders & Revenue</h3>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={charts?.monthlyData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" strokeOpacity={0.3} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
                  labelStyle={{ color: '#e4e4e7' }}
                  formatter={(val, name) => [name === 'revenue' ? fmtINR(val) : val, name === 'revenue' ? 'Revenue' : 'Orders']}
                />
                <Legend formatter={v => v === 'revenue' ? 'Revenue' : 'Orders'} />
                <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Orders by status donut */}
        <div className="card p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Orders by Status</h3>
          {loading ? <ChartSkeleton /> : (
            charts?.statusData?.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={charts.statusData}
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={90}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {charts.statusData.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.name] || '#a1a1aa'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
                    labelStyle={{ color: '#e4e4e7' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[240px] text-zinc-400 text-sm">No orders yet</div>
            )
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Top 5 categories */}
        <div className="card p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Top Categories by Volume</h3>
          {loading ? <ChartSkeleton /> : (
            charts?.topCategories?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={charts.topCategories} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" strokeOpacity={0.3} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
                    labelStyle={{ color: '#e4e4e7' }}
                  />
                  <Bar dataKey="orders" fill="#f97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[220px] text-zinc-400 text-sm">No data yet</div>
            )
          )}
        </div>

        {/* Daily signups area chart */}
        <div className="card p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">New Signups (Last 30 Days)</h3>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={charts?.signupData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" strokeOpacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#a1a1aa' }} interval={6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
                  labelStyle={{ color: '#e4e4e7' }}
                />
                <Area type="monotone" dataKey="signups" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="card p-5 xl:col-span-2">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Recent Orders</h3>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activity.orders.length === 0 ? (
            <div className="text-center py-8 text-zinc-400 dark:text-zinc-500 text-sm">No orders yet 📦</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[500px]">
                <thead>
                  <tr className="text-left text-xs text-zinc-400 dark:text-zinc-500 border-b border-zinc-100 dark:border-zinc-800">
                    <th className="pb-2 font-medium">Order ID</th>
                    <th className="pb-2 font-medium">Buyer</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {activity.orders.map(order => (
                    <tr key={order.id}>
                      <td className="py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        #{order.id.slice(-8).toUpperCase()}
                      </td>
                      <td className="py-3 text-zinc-900 dark:text-white font-medium">
                        {order.profiles?.full_name || '—'}
                      </td>
                      <td className="py-3 text-zinc-900 dark:text-white">{fmtINR(order.total_amount)}</td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                          order.status === 'delivered' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                          order.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                          order.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                          'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-zinc-500 dark:text-zinc-400 text-xs">{fmtDate(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent registrations */}
        <div className="card p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">New Registrations</h3>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activity.users.length === 0 ? (
            <div className="text-center py-8 text-zinc-400 dark:text-zinc-500 text-sm">No users yet 👤</div>
          ) : (
            <div className="space-y-3">
              {activity.users.map(user => (
                <div key={user.id} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    user.role === 'seller' ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400' :
                    user.role === 'admin' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                    'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}>
                    {user.full_name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                      {user.full_name || 'Unknown'}
                    </div>
                    <div className="text-xs text-zinc-400 capitalize">{user.role} · {user.city || '—'}</div>
                  </div>
                  <div className="text-xs text-zinc-400 shrink-0">{fmtDate(user.created_at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
