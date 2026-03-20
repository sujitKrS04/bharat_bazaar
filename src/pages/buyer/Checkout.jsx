import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CheckCircle, ChevronRight, MapPin, Package } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCart } from '../../store/cartStore'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa',
  'Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala',
  'Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland',
  'Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura',
  'Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu',
  'Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry',
]

const GST_RATE = 0.18

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)
}

const EMPTY_ADDR = {
  fullName: '', company: '', phone: '', address1: '', address2: '',
  city: '', state: '', pin: '', gstin: '', saveAddress: false,
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, getTotal, clearCart } = useCart()
  const { user, profile } = useAuth()
  const [step, setStep] = useState(1)
  const [addr, setAddr] = useState({
    ...EMPTY_ADDR,
    fullName: profile?.full_name || '',
    company: profile?.company_name || '',
    phone: profile?.phone || '',
    city: profile?.city || '',
    state: profile?.state || '',
    gstin: profile?.gst_number || '',
  })
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)

  const subtotal = getTotal()
  const gst = subtotal * GST_RATE
  const total = subtotal + gst

  // Group items by seller
  const grouped = items.reduce((acc, item) => {
    const key = item.sellerId || 'unknown'
    if (!acc[key]) acc[key] = { storeId: item.storeId, sellerName: item.sellerName, items: [] }
    acc[key].items.push(item)
    return acc
  }, {})

  function setField(k, v) {
    setAddr(a => ({ ...a, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }))
  }

  function validate() {
    const e = {}
    if (!addr.fullName.trim()) e.fullName = 'Full name is required'
    if (!addr.phone.trim() || !/^\d{10}$/.test(addr.phone.trim())) e.phone = 'Enter a valid 10-digit phone number'
    if (!addr.address1.trim()) e.address1 = 'Address is required'
    if (!addr.city.trim()) e.city = 'City is required'
    if (!addr.state) e.state = 'State is required'
    if (!addr.pin.trim() || !/^\d{6}$/.test(addr.pin.trim())) e.pin = 'Enter a valid 6-digit PIN code'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleNext() {
    if (validate()) setStep(2)
    else toast.error('Please fix the errors before continuing')
  }

  async function handlePlaceOrder() {
    if (items.length === 0) { toast.error('Your cart is empty'); return }
    setPlacing(true)
    try {
      const shippingAddress = {
        full_name: addr.fullName,
        company: addr.company,
        phone: addr.phone,
        address_line1: addr.address1,
        address_line2: addr.address2,
        city: addr.city,
        state: addr.state,
        pin_code: addr.pin,
        gstin: addr.gstin,
      }

      const orderIds = []

      for (const [sellerId, group] of Object.entries(grouped)) {
        const sellerTotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0)

        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            buyer_id: user.id,
            seller_id: sellerId === 'unknown' ? null : sellerId,
            store_id: group.storeId || null,
            status: 'pending',
            total_amount: sellerTotal,
            shipping_address: shippingAddress,
          })
          .select()
          .single()

        if (orderError) throw orderError
        orderIds.push(order.id)

        const orderItems = group.items.map(item => ({
          order_id: order.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
        }))

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems)

        if (itemsError) throw itemsError
      }

      clearCart()
      toast.success('Order placed successfully! 🎉')
      navigate('/buyer/orders')
    } catch (err) {
      console.error(err)
      toast.error('Failed to place order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
        <Package className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mb-4" />
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Nothing to checkout</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Your cart is empty. Add products before checking out.</p>
        <Link to="/buyer/browse" className="btn-primary">Browse Products</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-8">
        {[{ n: 1, label: 'Delivery Details' }, { n: 2, label: 'Review & Confirm' }].map(({ n, label }, i) => (
          <div key={n} className="flex items-center gap-2">
            {i > 0 && <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600" />}
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition ${
                step > n ? 'bg-green-500 text-white' :
                step === n ? 'bg-brand-500 text-white' :
                'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400'
              }`}>
                {step > n ? <CheckCircle className="w-4 h-4" /> : n}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step === n ? 'text-zinc-900 dark:text-white' : 'text-zinc-400'}`}>
                {label}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form / Review */}
        <div className="flex-1 min-w-0">
          {step === 1 ? (
            <div className="card p-5 space-y-4">
              <h2 className="font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-500" /> Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={addr.fullName}
                    onChange={e => setField('fullName', e.target.value)}
                    className={`input ${errors.fullName ? 'border-red-400' : ''}`}
                    placeholder="Ramesh Kumar"
                  />
                  {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Company / Business</label>
                  <input
                    value={addr.company}
                    onChange={e => setField('company', e.target.value)}
                    className="input"
                    placeholder="ABC Traders"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={addr.phone}
                    onChange={e => setField('phone', e.target.value)}
                    className={`input ${errors.phone ? 'border-red-400' : ''}`}
                    placeholder="9876543210"
                    maxLength={10}
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Address Line 1 <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={addr.address1}
                    onChange={e => setField('address1', e.target.value)}
                    className={`input ${errors.address1 ? 'border-red-400' : ''}`}
                    placeholder="Shop/House Number, Street Name"
                  />
                  {errors.address1 && <p className="text-xs text-red-500 mt-1">{errors.address1}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Address Line 2</label>
                  <input
                    value={addr.address2}
                    onChange={e => setField('address2', e.target.value)}
                    className="input"
                    placeholder="Landmark, Area (optional)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={addr.city}
                    onChange={e => setField('city', e.target.value)}
                    className={`input ${errors.city ? 'border-red-400' : ''}`}
                    placeholder="Mumbai"
                  />
                  {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={addr.state}
                    onChange={e => setField('state', e.target.value)}
                    className={`input ${errors.state ? 'border-red-400' : ''}`}
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={addr.pin}
                    onChange={e => setField('pin', e.target.value)}
                    className={`input ${errors.pin ? 'border-red-400' : ''}`}
                    placeholder="400001"
                    maxLength={6}
                  />
                  {errors.pin && <p className="text-xs text-red-500 mt-1">{errors.pin}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    GSTIN <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <input
                    value={addr.gstin}
                    onChange={e => setField('gstin', e.target.value.toUpperCase())}
                    className="input"
                    placeholder="22AAAAA0000A1Z5"
                    maxLength={15}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addr.saveAddress}
                  onChange={e => setField('saveAddress', e.target.checked)}
                  className="w-4 h-4 accent-brand-500 rounded"
                />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Save this address for future orders</span>
              </label>

              <button onClick={handleNext} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
                Continue to Review
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Delivery Address Review */}
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-500" /> Delivery Address
                  </h3>
                  <button onClick={() => setStep(1)} className="text-xs text-brand-500 hover:underline">Edit</button>
                </div>
                <div className="text-sm text-zinc-700 dark:text-zinc-300 space-y-0.5">
                  <p className="font-semibold">{addr.fullName} {addr.company ? `— ${addr.company}` : ''}</p>
                  <p>{addr.address1}{addr.address2 ? `, ${addr.address2}` : ''}</p>
                  <p>{addr.city}, {addr.state} - {addr.pin}</p>
                  <p className="text-zinc-500">📞 {addr.phone}</p>
                  {addr.gstin && <p className="text-zinc-500">GSTIN: {addr.gstin}</p>}
                </div>
              </div>

              {/* Items grouped by seller */}
              {Object.entries(grouped).map(([sellerId, group]) => {
                const groupTotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0)
                return (
                  <div key={sellerId} className="card p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">{group.sellerName || 'Store'}</p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">₹{fmt(groupTotal)}</p>
                    </div>
                    <div className="space-y-2">
                      {group.items.map(item => (
                        <div key={item.productId} className="flex items-center gap-3 text-sm">
                          <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
                            {item.image ? (
                              <img src={item.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                            )}
                          </div>
                          <span className="flex-1 text-zinc-700 dark:text-zinc-300 truncate">{item.name}</span>
                          <span className="text-zinc-500">×{item.quantity}</span>
                          <span className="font-medium text-zinc-900 dark:text-white whitespace-nowrap">
                            ₹{fmt(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              <div className="card p-4 bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-800 dark:text-amber-400 font-medium">
                  💳 Payment via bank transfer / UPI after order confirmation by seller.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:w-64 shrink-0">
          <div className="card p-5 sticky top-4">
            <h2 className="font-semibold text-zinc-900 dark:text-white mb-4">Order Total</h2>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span>₹{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>GST (18%)</span>
                <span>₹{fmt(gst)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping</span>
                <span className="text-xs italic">TBD</span>
              </div>
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-2 flex justify-between font-bold text-zinc-900 dark:text-white">
                <span>Total</span>
                <span className="text-brand-500">₹{fmt(total)}</span>
              </div>
            </div>

            {step === 2 && (
              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="btn-primary w-full text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {placing ? 'Placing Order...' : '🎉 Place Order'}
              </button>
            )}

            <Link to="/buyer/cart" className="block text-center text-xs text-zinc-400 hover:text-brand-500 mt-3">
              ← Back to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
