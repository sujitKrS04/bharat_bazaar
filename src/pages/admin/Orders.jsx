import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { Download, Search } from 'lucide-react'
import toast from 'react-hot-toast'

function fmtINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}
function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-14 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
      ))}
    </div>
  )
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [detailOrder, setDetailOrder] = useState(null)
  const [detailItems, setDetailItems] = useState([])
  const [detailLoading, setDetailLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          buyer:profiles!orders_buyer_id_fkey(full_name, phone),
          stores(name)
        `)
        .order('created_at', { ascending: false })
      if (error) throw error
      setOrders(data || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = orders.filter(o => {
    const q = search.toLowerCase()
    const matchSearch = !q
      || o.id.toLowerCase().includes(q)
      || o.buyer?.full_name?.toLowerCase().includes(q)
      || o.stores?.name?.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    const matchFrom = !dateFrom || new Date(o.created_at) >= new Date(dateFrom)
    const matchTo = !dateTo || new Date(o.created_at) <= new Date(dateTo + 'T23:59:59')
    return matchSearch && matchStatus && matchFrom && matchTo
  })

  async function openDetail(order) {
    setDetailOrder(order)
    setDetailLoading(true)
    try {
      const { data } = await supabase
        .from('order_items')
        .select('*, products(name, images)')
        .eq('order_id', order.id)
      setDetailItems(data || [])
    } catch {}
    setDetailLoading(false)
  }

  function exportCSV() {
    const headers = ['Order ID', 'Buyer', 'Seller Store', 'Amount (INR)', 'Status', 'Date']
    const rows = filtered.map(o => [
      o.id,
      o.buyer?.full_name || '—',
      o.stores?.name || '—',
      o.total_amount,
      o.status,
      fmtDate(o.created_at),
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bharatbazaar-orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('✅ Orders exported to CSV')
  }

  const statusBadge = (status) => {
    const map = {
      pending: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
      confirmed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
      processing: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
      shipped: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
      delivered: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    }
    return map[status] || 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Order Management</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">All orders across the platform</p>
        </div>
        <button
          onClick={exportCSV}
          disabled={loading || filtered.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500 text-white text-sm font-medium hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition shrink-0"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            className="input pl-9 h-10"
            placeholder="Search order ID, buyer, store..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input h-10 w-auto min-w-36 capitalize"
        >
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s} className="capitalize">{s === 'all' ? 'All Status' : s}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
          className="input h-10 w-auto"
          title="From date"
        />
        <input
          type="date"
          value={dateTo}
          onChange={e => setDateTo(e.target.value)}
          className="input h-10 w-auto"
          title="To date"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {loading ? '...' : `${filtered.length} orders`}
          </span>
        </div>

        {error ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-zinc-500 dark:text-zinc-400">❌ {error}</p>
            <button onClick={load} className="btn-secondary text-sm">Retry</button>
          </div>
        ) : loading ? (
          <div className="p-4"><TableSkeleton /></div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">🛒</div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[750px]">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-left text-xs text-zinc-400 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Buyer</th>
                  <th className="px-4 py-3 font-medium">Seller Store</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filtered.map(order => (
                  <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      #{order.id.slice(-10).toUpperCase()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-900 dark:text-white">{order.buyer?.full_name || '—'}</div>
                      <div className="text-xs text-zinc-400">{order.buyer?.phone || ''}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{order.stores?.name || '—'}</td>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-white">{fmtINR(order.total_amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">{fmtDate(order.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openDetail(order)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setDetailOrder(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-zinc-900 dark:text-white">
                Order #{detailOrder.id.slice(-10).toUpperCase()}
              </h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge(detailOrder.status)}`}>
                {detailOrder.status}
              </span>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-zinc-400">Buyer</span><p className="font-medium text-zinc-900 dark:text-white">{detailOrder.buyer?.full_name || '—'}</p></div>
                <div><span className="text-zinc-400">Store</span><p className="font-medium text-zinc-900 dark:text-white">{detailOrder.stores?.name || '—'}</p></div>
                <div><span className="text-zinc-400">Amount</span><p className="font-medium text-zinc-900 dark:text-white">{fmtINR(detailOrder.total_amount)}</p></div>
                <div><span className="text-zinc-400">Date</span><p className="font-medium text-zinc-900 dark:text-white">{fmtDate(detailOrder.created_at)}</p></div>
              </div>
              {detailOrder.shipping_address && (
                <div className="text-sm">
                  <span className="text-zinc-400 block mb-1">Shipping Address</span>
                  <p className="text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3">
                    {detailOrder.shipping_address.name && <><strong>{detailOrder.shipping_address.name}</strong><br /></>}
                    {detailOrder.shipping_address.address}, {detailOrder.shipping_address.city}, {detailOrder.shipping_address.state} - {detailOrder.shipping_address.pin}
                  </p>
                </div>
              )}
              <div className="text-sm">
                <span className="text-zinc-400 block mb-2">Items</span>
                {detailLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map(i => <div key={i} className="h-10 bg-zinc-200 dark:bg-zinc-700 rounded-lg animate-pulse" />)}
                  </div>
                ) : detailItems.length === 0 ? (
                  <p className="text-zinc-400 text-sm">No items found</p>
                ) : (
                  <div className="space-y-2">
                    {detailItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3">
                        {item.products?.images?.[0] ? (
                          <img src={item.products.images[0]} className="w-10 h-10 rounded-lg object-cover shrink-0" alt="" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-sm shrink-0">📦</div>
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-zinc-900 dark:text-white text-sm">{item.products?.name || '—'}</p>
                          <p className="text-xs text-zinc-400">Qty: {item.quantity} × {fmtINR(item.unit_price)}</p>
                        </div>
                        <p className="font-medium text-zinc-900 dark:text-white">{fmtINR(item.total_price)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setDetailOrder(null)} className="btn-secondary w-full">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
