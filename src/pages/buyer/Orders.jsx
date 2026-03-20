import { useState, useEffect } from 'react'
import { X, Package, MapPin, Phone, MessageSquare, CheckCircle, Clock, Truck, XCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

const STATUS_BADGE = {
  pending:    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed:  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  processing: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  shipped:    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered:  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  rejected:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

const TIMELINE_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)
}

function TimelineStep({ label, done, current }) {
  const Icon = label === 'pending' ? Clock :
    label === 'confirmed' ? CheckCircle :
    label === 'processing' ? Package :
    label === 'shipped' ? Truck :
    CheckCircle
  return (
    <div className="flex flex-col items-center gap-1 flex-1">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
        done ? 'bg-green-500 text-white' :
        current ? 'bg-brand-500 text-white' :
        'bg-zinc-200 dark:bg-zinc-700 text-zinc-400'
      }`}>
        <Icon className="w-4 h-4" />
      </div>
      <span className={`text-xs font-medium capitalize text-center ${
        done || current ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400'
      }`}>{label}</span>
    </div>
  )
}

function OrderDetailModal({ order, onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('order_items')
      .select('*, products(name, images, unit)')
      .eq('order_id', order.id)
      .then(({ data }) => {
        setItems(data || [])
        setLoading(false)
      })
  }, [order.id])

  const addr = order.shipping_address || {}
  const currentIdx = TIMELINE_STEPS.indexOf(order.status)
  const isCancelledOrRejected = ['cancelled', 'rejected'].includes(order.status)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="card w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800 sticky top-0 bg-white dark:bg-zinc-900 z-10">
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-white">Order Details</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">#{order.id.slice(0, 12)}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status Timeline */}
          {!isCancelledOrRejected ? (
            <div className="flex items-start gap-0 relative">
              <div className="absolute top-4 left-4 right-4 h-0.5 bg-zinc-200 dark:bg-zinc-700 z-0" />
              {TIMELINE_STEPS.map((step, i) => (
                <TimelineStep
                  key={step}
                  label={step}
                  done={currentIdx > i}
                  current={currentIdx === i}
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/10 rounded-xl">
              <XCircle className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium text-red-600 dark:text-red-400 capitalize">
                Order {order.status}
              </span>
            </div>
          )}

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Seller</p>
              <p className="font-medium text-zinc-800 dark:text-zinc-200">{order.stores?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Order Date</p>
              <p className="font-medium text-zinc-800 dark:text-zinc-200">
                {new Date(order.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Total Amount</p>
              <p className="font-bold text-brand-500">₹{fmt(order.total_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Status</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_BADGE[order.status] || ''}`}>
                {order.status}
              </span>
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">Items Ordered</h4>
            {loading ? (
              <div className="space-y-2">
                {[1, 2].map(i => <div key={i} className="h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />)}
              </div>
            ) : (
              <div className="space-y-2">
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
                      {item.products?.images?.[0] ? (
                        <img src={item.products.images[0]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-800 dark:text-zinc-200 truncate">{item.products?.name || '—'}</p>
                      <p className="text-xs text-zinc-500">
                        {item.quantity} {item.products?.unit || 'units'} × ₹{fmt(item.unit_price)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white whitespace-nowrap">
                      ₹{fmt(item.total_price)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Delivery Address */}
          {addr.address_line1 && (
            <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-500" /> Delivery Address
              </h4>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-0.5">
                <p className="font-medium text-zinc-800 dark:text-zinc-200">{addr.full_name}</p>
                <p>{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}</p>
                <p>{addr.city}, {addr.state} - {addr.pin_code}</p>
                {addr.phone && <p className="flex items-center gap-1"><Phone className="w-3 h-3" /> {addr.phone}</p>}
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full btn-secondary text-sm py-2.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    if (!user) return
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select('*, stores(name, city), order_items(id)')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false })
      if (!error) setOrders(data || [])
      else toast.error('Failed to load orders')
      setLoading(false)
    }
    load()
  }, [user])

  const filtered = activeTab === 'all'
    ? orders
    : orders.filter(o =>
        activeTab === 'cancelled'
          ? ['cancelled', 'rejected'].includes(o.status)
          : o.status === activeTab
      )

  return (
    <>
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}

      <div className="max-w-5xl">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white mb-5">My Orders</h1>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 overflow-x-auto pb-1">
          {TABS.map(tab => {
            const count = tab === 'all' ? orders.length :
              tab === 'cancelled' ? orders.filter(o => ['cancelled', 'rejected'].includes(o.status)).length :
              orders.filter(o => o.status === tab).length
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium capitalize whitespace-nowrap transition flex items-center gap-1.5 ${
                  activeTab === tab
                    ? 'bg-brand-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {tab}
                {count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                    activeTab === tab ? 'bg-white/25 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <Package className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mb-3" />
              <p className="font-medium text-zinc-700 dark:text-zinc-300">No orders found</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-4">
                {activeTab === 'all' ? "You haven't placed any orders yet." : `No ${activeTab} orders.`}
              </p>
              {activeTab === 'all' && (
                <Link to="/buyer/browse" className="btn-primary text-sm">Browse Products</Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
                  <tr className="text-xs text-zinc-500 dark:text-zinc-400">
                    <th className="text-left px-4 py-3 font-medium">Order ID</th>
                    <th className="text-left px-4 py-3 font-medium">Items</th>
                    <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Seller</th>
                    <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Date</th>
                    <th className="text-right px-4 py-3 font-medium">Total</th>
                    <th className="text-center px-4 py-3 font-medium">Status</th>
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
                  {filtered.map(order => (
                    <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        #{order.id.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                        {order.order_items?.length || 0} item{order.order_items?.length !== 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 hidden md:table-cell">
                        {order.stores?.name || '—'}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 hidden sm:table-cell">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-zinc-900 dark:text-white whitespace-nowrap">
                        ₹{fmt(order.total_amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_BADGE[order.status] || STATUS_BADGE.pending}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-xs text-brand-500 hover:underline font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
