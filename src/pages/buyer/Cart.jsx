import { Link } from 'react-router-dom'
import { Trash2, ShoppingCart, ArrowRight, Package } from 'lucide-react'
import { useCart } from '../../store/cartStore'

const GST_RATE = 0.18

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)
}

function CartItem({ item }) {
  const { updateQty, removeFromCart } = useCart()

  return (
    <div className="flex items-start gap-3 py-4 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
      <div className="w-16 h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-snug truncate">{item.name}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          ₹{fmt(item.price)} / {item.unit || 'piece'}
        </p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">Min. {item.moq} units</p>
      </div>

      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
        <input
          type="number"
          min={item.moq}
          value={item.quantity}
          onChange={e => updateQty(item.productId, Number(e.target.value))}
          className="input w-20 py-1.5 text-sm text-center"
        />
        <div className="text-right">
          <p className="text-sm font-bold text-zinc-900 dark:text-white whitespace-nowrap">
            ₹{fmt(item.price * item.quantity)}
          </p>
        </div>
        <button
          onClick={() => removeFromCart(item.productId)}
          className="p-2 rounded-xl text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-500 transition"
          title="Remove"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default function Cart() {
  const { items, getTotal, getItemCount } = useCart()
  const itemCount = getItemCount()
  const subtotal = getTotal()
  const gst = subtotal * GST_RATE
  const total = subtotal + gst

  // Group by seller/store
  const grouped = items.reduce((acc, item) => {
    const key = item.storeId || item.sellerId || 'unknown'
    if (!acc[key]) acc[key] = { name: item.sellerName || 'Store', items: [] }
    acc[key].items.push(item)
    return acc
  }, {})

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
        <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-5">
          <ShoppingCart className="w-12 h-12 text-zinc-300 dark:text-zinc-600" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">
          Looks like you haven't added any products yet. Start browsing our wholesale catalogue!
        </p>
        <Link to="/buyer/browse" className="btn-primary flex items-center gap-2">
          <Package className="w-4 h-4" />
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
          My Cart
          <span className="text-zinc-500 dark:text-zinc-400 font-normal text-base ml-2">({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
        </h1>
        <Link to="/buyer/browse" className="text-sm text-brand-500 hover:underline">
          + Add more items
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Cart Items */}
        <div className="flex-1 min-w-0 space-y-4">
          {Object.entries(grouped).map(([key, group]) => {
            const groupTotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0)
            return (
              <div key={key} className="card p-4">
                <div className="flex items-center justify-between mb-1 pb-3 border-b border-zinc-50 dark:border-zinc-800">
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                    {group.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Subtotal: <span className="font-semibold text-zinc-800 dark:text-zinc-200">₹{fmt(groupTotal)}</span>
                  </p>
                </div>
                {group.items.map(item => (
                  <CartItem key={item.productId} item={item} />
                ))}
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:w-72 shrink-0">
          <div className="card p-5 sticky top-4">
            <h2 className="font-semibold text-zinc-900 dark:text-white mb-4">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal ({itemCount} items)</span>
                <span>₹{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>GST (18% est.)</span>
                <span>₹{fmt(gst)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping</span>
                <span className="text-xs italic">Calculated at checkout</span>
              </div>
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 flex justify-between font-bold text-base text-zinc-900 dark:text-white">
                <span>Total</span>
                <span className="text-brand-500">₹{fmt(total)}</span>
              </div>
            </div>

            <Link
              to="/buyer/checkout"
              className="btn-primary w-full flex items-center justify-center gap-2 mt-5 text-sm"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/buyer/browse"
              className="block text-center text-sm text-brand-500 hover:underline mt-3"
            >
              Continue Shopping
            </Link>

            <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center mt-4 leading-relaxed">
              Payment via bank transfer or UPI after order confirmation.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
