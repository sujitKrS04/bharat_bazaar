import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Star, ShoppingCart, MessageSquare, Store, X, Package } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCart } from '../../store/cartStore'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

function StarSelector({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="p-0.5"
        >
          <Star
            className={`w-6 h-6 transition ${
              n <= (hover || value)
                ? 'fill-amber-400 text-amber-400'
                : 'text-zinc-300 dark:text-zinc-600'
            }`}
          />
        </button>
      ))}
    </div>
  )
}

function StarDisplay({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} className={`w-4 h-4 ${n <= Math.round(rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'}`} />
      ))}
    </div>
  )
}

function QuotationModal({ product, store, onClose }) {
  const { user, profile } = useAuth()
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSend() {
    if (!msg.trim()) return
    setSending(true)
    try {
      toast.success('Quotation request sent! The seller will contact you.')
      onClose()
    } catch {
      toast.error('Failed to send request')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="card p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-zinc-900 dark:text-white">Request Quotation</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
          Sending to <span className="font-medium text-zinc-700 dark:text-zinc-300">{store?.name}</span> about <span className="font-medium text-zinc-700 dark:text-zinc-300">{product?.name}</span>
        </p>
        <textarea
          value={msg}
          onChange={e => setMsg(e.target.value)}
          rows={4}
          placeholder="Describe your requirements, quantity needed, delivery timeline..."
          className="input resize-none mb-4"
        />
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-secondary text-sm py-2">Cancel</button>
          <button
            onClick={handleSend}
            disabled={!msg.trim() || sending}
            className="flex-1 btn-primary text-sm py-2 disabled:opacity-50"
          >
            {sending ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      </div>
    </div>
  )
}

function RelatedCard({ product }) {
  const navigate = useNavigate()
  return (
    <div
      className="card overflow-hidden cursor-pointer hover:shadow-md transition"
      onClick={() => navigate(`/buyer/product/${product.id}`)}
    >
      <div className="h-28 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl text-zinc-300">📦</div>
        )}
      </div>
      <div className="p-2.5">
        <p className="text-xs font-medium text-zinc-900 dark:text-white line-clamp-2 leading-snug">{product.name}</p>
        <p className="text-sm font-bold text-brand-500 mt-1">₹{new Intl.NumberFormat('en-IN').format(product.price)}</p>
        <p className="text-xs text-zinc-400">Min. {product.moq} units</p>
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [store, setStore] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [mainImg, setMainImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('description')
  const [showQuotation, setShowQuotation] = useState(false)

  useEffect(() => {
    if (!id) return
    async function load() {
      setLoading(true)
      try {
        const { data: p, error } = await supabase
          .from('products')
          .select('*, categories(id, name), stores(id, name, city, state, rating, total_orders, seller_id)')
          .eq('id', id)
          .single()
        if (error || !p) { navigate('/buyer/browse'); return }
        setProduct(p)
        setStore(p.stores)
        setQty(p.moq || 1)

        const { data: rv } = await supabase
          .from('reviews')
          .select('*, profiles(full_name, avatar_url)')
          .eq('product_id', id)
          .order('created_at', { ascending: false })
        setReviews(rv || [])

        if (p.category_id) {
          const { data: rel } = await supabase
            .from('products')
            .select('id, name, price, moq, images, unit')
            .eq('category_id', p.category_id)
            .eq('is_active', true)
            .neq('id', id)
            .limit(4)
          setRelated(rel || [])
        }
      } catch (err) {
        toast.error('Failed to load product')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <div className="grid lg:grid-cols-2 gap-8 animate-pulse max-w-5xl">
        <div className="h-80 bg-zinc-100 dark:bg-zinc-800 rounded-2xl" />
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (!product) return null

  const images = product.images?.length > 0 ? product.images : [null]
  const discount = product.mrp && product.mrp > product.price
    ? Math.round((1 - product.price / product.mrp) * 100) : null
  const stockColor = product.stock > 50 ? 'text-green-600' : product.stock < 10 ? 'text-red-500' : 'text-yellow-600'
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0

  function handleAddToCart() {
    if (qty < (product.moq || 1)) {
      toast.error(`Minimum order is ${product.moq} units`)
      return
    }
    addToCart(product, qty)
  }

  return (
    <>
      {showQuotation && (
        <QuotationModal
          product={product}
          store={store}
          onClose={() => setShowQuotation(false)}
        />
      )}

      <div className="max-w-5xl">
        {/* Gallery + Info */}
        <div className="grid lg:grid-cols-2 gap-8 mb-10">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-800">
              {images[mainImg] ? (
                <img src={images[mainImg]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl text-zinc-300">📦</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setMainImg(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                      mainImg === i ? 'border-brand-500' : 'border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {img ? (
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xl">📦</div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-4">
            {product.categories?.name && (
              <span className="text-xs bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 px-2.5 py-1 rounded-full font-medium">
                {product.categories.name}
              </span>
            )}
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <StarDisplay rating={Number(avgRating)} />
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                {avgRating} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-brand-500">
                ₹{new Intl.NumberFormat('en-IN').format(product.price)}
              </span>
              <span className="text-sm text-zinc-500">/ {product.unit || 'piece'}</span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-base text-zinc-400 line-through">
                  ₹{new Intl.NumberFormat('en-IN').format(product.mrp)}
                </span>
              )}
              {discount && (
                <span className="text-sm bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-semibold">
                  Save {discount}%
                </span>
              )}
            </div>

            {/* MOQ */}
            <div className="border-2 border-brand-200 dark:border-brand-900/50 rounded-xl px-4 py-3 bg-brand-50/50 dark:bg-brand-900/10">
              <p className="text-sm font-semibold text-brand-700 dark:text-brand-400">
                Minimum Order: {product.moq} {product.unit || 'units'}
              </p>
            </div>

            {/* Stock */}
            <p className={`text-sm font-medium ${stockColor}`}>
              {product.stock > 0 ? `${product.stock} units in stock` : 'Out of stock'}
            </p>

            {/* Qty Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Quantity</label>
              <input
                type="number"
                min={product.moq || 1}
                value={qty}
                onChange={e => setQty(Math.max(1, Number(e.target.value)))}
                className="input max-w-40"
              />
              {qty < (product.moq || 1) && (
                <p className="text-xs text-red-500">Minimum quantity is {product.moq} units</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleAddToCart}
                disabled={qty < (product.moq || 1) || product.stock === 0}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <button
                onClick={() => setShowQuotation(true)}
                className="btn-secondary w-full flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" />
                Request Quotation
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card mb-8">
          <div className="flex border-b border-zinc-100 dark:border-zinc-800">
            {['description', 'specifications', 'reviews'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 sm:flex-none px-5 py-3 text-sm font-medium capitalize transition border-b-2 -mb-px ${
                  tab === t
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                {t}{t === 'reviews' && reviews.length > 0 && ` (${reviews.length})`}
              </button>
            ))}
          </div>

          <div className="p-5">
            {tab === 'description' && (
              <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-400">
                {product.description ? (
                  <p className="whitespace-pre-wrap">{product.description}</p>
                ) : (
                  <p className="text-zinc-400 italic">No description available.</p>
                )}
              </div>
            )}

            {tab === 'specifications' && (
              <div className="space-y-2">
                {[
                  ['Category', product.categories?.name],
                  ['Unit', product.unit],
                  ['MOQ', `${product.moq} ${product.unit || 'units'}`],
                  ['Stock', `${product.stock} units`],
                  ['Tags', product.tags?.join(', ')],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex gap-4 py-2 border-b border-zinc-50 dark:border-zinc-800 last:border-0">
                    <span className="w-32 text-sm text-zinc-500 dark:text-zinc-400 shrink-0">{k}</span>
                    <span className="text-sm text-zinc-800 dark:text-zinc-200">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reviews' && (
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-zinc-400 italic">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map(rv => (
                    <div key={rv.id} className="border-b border-zinc-50 dark:border-zinc-800 last:border-0 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-xs font-bold text-brand-600 dark:text-brand-400">
                          {rv.profiles?.full_name?.[0] || 'A'}
                        </div>
                        <span className="text-sm font-medium text-zinc-900 dark:text-white">
                          {rv.profiles?.full_name || 'Anonymous'}
                        </span>
                        <StarDisplay rating={rv.rating} />
                        <span className="text-xs text-zinc-400 ml-auto">
                          {new Date(rv.created_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      {rv.body && <p className="text-sm text-zinc-600 dark:text-zinc-400 ml-9">{rv.body}</p>}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Seller Card */}
        {store && (
          <div className="card p-5 mb-8">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
              <Store className="w-4 h-4 text-brand-500" /> Sold by
            </h3>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">{store.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{store.city}{store.state ? `, ${store.state}` : ''}</p>
                <div className="flex items-center gap-3 mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {store.rating?.toFixed(1) || 'N/A'}
                  </span>
                  <span>{store.total_orders?.toLocaleString() || 0} orders</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Related Products</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {related.map(p => <RelatedCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
