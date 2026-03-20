import { useEffect, useState, useCallback } from 'react'
import { X, Package, MapPin, Phone, CheckCircle, Truck, Clock, AlertCircle, Eye } from 'lucide-react'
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

const TABS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

function fmt(n) {
  return new Intl.NumberFormat('en-IN').format(Math.round(n || 0))
}

// ---- Confirm Dialog ----
function ConfirmDialog({ title, body, fields = [], onConfirm, onCancel }) {
  const [values, setValues] = useState({})
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
      <div className="card w-full max-w-sm p-6 space-y-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold text-zinc-900 dark:text-white">{title}</h3>
        {body && <p className="text-sm text-zinc-600 dark:text-zinc-400">{body}</p>}
        {fields.map(f => (
          <div key={f.key}>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{f.label}</label>
            <input value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} className="input text-sm" placeholder={f.placeholder} />
          </div>
        ))}
        <div className="flex gap-3 justify-end pt-1">
          <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
          <button onClick={() => onConfirm(values)} className="btn-primary text-sm">Confirm</button>
        </div>
      </div>
    </div>
  )
}

// ---- Order Detail Modal ----
function OrderDetailModal({ order, onClose, onStatusUpdate }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('order_items').select('*, products(name, images, unit)')
      .eq('order_id', order.id).then(({ data }) => { setItems(data || []); setLoading(false) })
  }, [order.id])

  const addr = order.shipping_address || {}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800 sticky top-0 bg-white dark:bg-zinc-900 z-10">
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-white">Order Details</h3>
            <p className="text-xs text-zinc-500 font-mono">#{order.id.slice(0,12)}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${STATUS_BADGE[order.status]}`}>{order.status}</span>
            <span className="text-sm text-zinc-500">{new Date(order.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</span>
          </div>

          {/* Buyer */}
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Buyer</p>
            <p className="font-medium text-zinc-900 dark:text-white">{order.profiles?.full_name || '—'}</p>
            {order.profiles?.phone && (
              <p className="text-sm text-zinc-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{order.profiles.phone}</p>
            )}
            {(addr.city || addr.state) && (
              <p className="text-sm text-zinc-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {[addr.address_line_1, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
              </p>
            )}
            {order.profiles?.company_name && <p className="text-xs text-zinc-400">{order.profiles.company_name}</p>}
          </div>

          {/* Items */}
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-2">Items</p>
            {loading ? <div className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" /> : (
              <div className="space-y-2">
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0">
                      {item.products?.images?.[0] ? <img src={item.products.images[0]} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{item.products?.name}</p>
                      <p className="text-xs text-zinc-400">Qty: {item.quantity} {item.products?.unit || 'units'}</p>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">₹{fmt(item.total_price)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total */}
          <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 flex justify-between">
            <span className="font-semibold text-zinc-900 dark:text-white">Total Amount</span>
            <span className="font-bold text-lg text-brand-500">₹{fmt(order.total_amount)}</span>
          </div>

          {/* Tracking */}
          {order.tracking_number && (
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3">
              <p className="text-xs font-semibold text-purple-700 dark:text-purple-400">Tracking</p>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{order.tracking_number}</p>
              {order.courier_name && <p className="text-xs text-zinc-400">{order.courier_name}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const { user } = useAuth()
  const [tab, setTab] = useState('all')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [storeId, setStoreId] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase.from('stores').select('id').eq('seller_id', user.id).maybeSingle()
      .then(({ data }) => setStoreId(data?.id || null))
  }, [user])

  const fetchOrders = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      let query = supabase.from('orders')
        .select('*, profiles!orders_buyer_id_fkey(full_name, city, phone, company_name), order_items(id)')
        .order('created_at', { ascending: false })
      if (storeId) query = query.eq('store_id', storeId)
      else query = query.eq('seller_id', user.id)
      if (tab !== 'all') query = query.eq('status', tab)
      const { data, error } = await query
      if (error) throw error
      setOrders(data || [])
    } catch {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [user, tab, storeId])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  async function updateStatus(orderId, newStatus, extra = {}) {
    const { error } = await supabase.from('orders').update({ status: newStatus, ...extra }).eq('id', orderId)
    if (error) { toast.error('Failed to update order'); return }
    toast.success(`Order marked as ${newStatus}`)
    fetchOrders()
    setSelectedOrder(prev => prev?.id === orderId ? { ...prev, status: newStatus, ...extra } : prev)
  }

  function renderActions(order) {
    const { status } = order
    const btns = []
    if (status === 'pending') {
      btns.push(
        <button key="accept" onClick={() => setConfirm({
          title: 'Accept Order?', body: `Confirm order #${order.id.slice(0,8)}?`,
          onConfirm: () => updateStatus(order.id, 'confirmed'),
        })} className="text-xs px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg font-medium hover:bg-green-200 transition">
          Accept
        </button>,
        <button key="reject" onClick={() => setConfirm({
          title: 'Reject Order?', body: `Reject order #${order.id.slice(0,8)}? Buyer will be notified.`,
          onConfirm: () => updateStatus(order.id, 'rejected'),
        })} className="text-xs px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg font-medium hover:bg-red-200 transition">
          Reject
        </button>
      )
    }
    if (status === 'confirmed') {
      btns.push(
        <button key="proc" onClick={() => updateStatus(order.id, 'processing')}
          className="text-xs px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-lg font-medium hover:bg-orange-200 transition">
          Processing
        </button>,
        <button key="ship" onClick={() => setConfirm({
          title: 'Mark as Shipped', body: `Enter tracking information for order #${order.id.slice(0,8)}.`,
          fields: [
            { key: 'tracking_number', label: 'Tracking Number', placeholder: 'AWB123456789' },
            { key: 'courier_name', label: 'Courier / Logistics', placeholder: 'Delhivery, DTDC...' },
          ],
          onConfirm: (vals) => updateStatus(order.id, 'shipped', { tracking_number: vals.tracking_number || null, courier_name: vals.courier_name || null }),
        })} className="text-xs px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-lg font-medium hover:bg-purple-200 transition">
          Ship
        </button>
      )
    }
    if (status === 'shipped') {
      btns.push(
        <button key="deliver" onClick={() => setConfirm({
          title: 'Mark as Delivered?', body: `Confirm that order #${order.id.slice(0,8)} has been delivered?`,
          onConfirm: () => updateStatus(order.id, 'delivered'),
        })} className="text-xs px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg font-medium hover:bg-green-200 transition">
          Delivered
        </button>
      )
    }
    return btns
  }

  const TAB_COUNTS = {}
  orders.forEach(o => { TAB_COUNTS[o.status] = (TAB_COUNTS[o.status] || 0) + 1 })

  return (
    <div className="max-w-6xl space-y-5">
      {confirm && (
        <ConfirmDialog
          {...confirm}
          onConfirm={(vals) => { confirm.onConfirm(vals); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={(id, s, extra) => updateStatus(id, s, extra)}
        />
      )}

      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Orders</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Manage and update your customer orders</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 overflow-x-auto pb-0.5">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition whitespace-nowrap flex items-center gap-1.5 ${
              tab === t
                ? 'bg-brand-500 text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Order ID</th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Buyer</th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">City</th>
                <th className="p-3 text-center font-medium text-zinc-500 dark:text-zinc-400">Items</th>
                <th className="p-3 text-right font-medium text-zinc-500 dark:text-zinc-400">Amount</th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Date</th>
                <th className="p-3 text-center font-medium text-zinc-500 dark:text-zinc-400">Status</th>
                <th className="p-3 text-center font-medium text-zinc-500 dark:text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="p-3"><div className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <Package className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                    <p className="text-sm text-zinc-400">No {tab !== 'all' ? tab : ''} orders</p>
                  </td>
                </tr>
              ) : orders.map(order => (
                <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                  <td className="p-3 font-mono text-xs text-zinc-500">#{order.id.slice(0,8)}</td>
                  <td className="p-3">
                    <p className="text-sm font-medium text-zinc-900 dark:text-white">{order.profiles?.full_name || '—'}</p>
                    {order.profiles?.company_name && <p className="text-xs text-zinc-400">{order.profiles.company_name}</p>}
                  </td>
                  <td className="p-3 text-xs text-zinc-500 dark:text-zinc-400">{order.profiles?.city || '—'}</td>
                  <td className="p-3 text-center text-zinc-700 dark:text-zinc-300">{order.order_items?.length || 0}</td>
                  <td className="p-3 text-right font-semibold text-zinc-900 dark:text-white">₹{fmt(order.total_amount)}</td>
                  <td className="p-3 text-xs text-zinc-500">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'2-digit' })}
                  </td>
                  <td className="p-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_BADGE[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      <button onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1 text-xs px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg hover:bg-zinc-200 transition">
                        <Eye className="w-3 h-3" /> View
                      </button>
                      {renderActions(order)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
