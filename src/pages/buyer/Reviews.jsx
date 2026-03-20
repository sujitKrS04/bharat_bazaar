import { useState, useEffect } from 'react'
import { Star, Package, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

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
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={`w-7 h-7 transition ${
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

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent']

function ReviewCard({ item, order, onReviewed }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (rating === 0) { toast.error('Please select a rating'); return }
    setSubmitting(true)
    try {
      const { error } = await supabase.from('reviews').insert({
        buyer_id: user.id,
        seller_id: order.seller_id,
        product_id: item.product_id,
        order_id: order.id,
        rating,
        body: body.trim() || null,
      })
      if (error) throw error
      toast.success('Review submitted! Thank you.')
      onReviewed(item.id)
    } catch (err) {
      toast.error('Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const product = item.products
  const img = product?.images?.[0]

  return (
    <div className="card p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-16 h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
          {img ? (
            <img src={img} alt={product?.name} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-zinc-900 dark:text-white text-sm leading-snug line-clamp-2">
            {product?.name || 'Product'}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {item.quantity} {product?.unit || 'units'} · Ordered {new Date(order.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            from {order.stores?.name || 'Store'}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Your Rating
          </label>
          <StarSelector value={rating} onChange={setRating} />
          {rating > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{RATING_LABELS[rating]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Review <span className="text-zinc-400 font-normal">(optional)</span>
          </label>
          <textarea
            rows={3}
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Share your experience with this product and seller..."
            className="input resize-none text-sm"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting || rating === 0}
          className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </div>
    </div>
  )
}

export default function Reviews() {
  const { user } = useAuth()
  const [pendingItems, setPendingItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewed, setReviewed] = useState(new Set())

  useEffect(() => {
    if (!user) return
    async function load() {
      setLoading(true)
      try {
        // Get delivered orders
        const { data: orders, error: ordErr } = await supabase
          .from('orders')
          .select('id, seller_id, created_at, stores(name), order_items(id, product_id, quantity, products(name, images, unit))')
          .eq('buyer_id', user.id)
          .eq('status', 'delivered')

        if (ordErr) throw ordErr

        // Get existing reviews for this buyer
        const { data: existingReviews } = await supabase
          .from('reviews')
          .select('product_id, order_id')
          .eq('buyer_id', user.id)

        const reviewedKeys = new Set(
          (existingReviews || []).map(r => `${r.order_id}__${r.product_id}`)
        )

        // Build list of items missing reviews
        const items = []
        for (const order of orders || []) {
          for (const item of order.order_items || []) {
            const key = `${order.id}__${item.product_id}`
            if (!reviewedKeys.has(key)) {
              items.push({ item, order })
            }
          }
        }

        setPendingItems(items)
      } catch (err) {
        toast.error('Failed to load reviews')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  function handleReviewed(itemId) {
    setReviewed(prev => new Set([...prev, itemId]))
  }

  const visible = pendingItems.filter(({ item }) => !reviewed.has(item.id))

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="h-6 w-40 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse mb-5" />
        {[1, 2].map(i => (
          <div key={i} className="h-52 bg-zinc-100 dark:bg-zinc-800 rounded-2xl animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Leave Reviews</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Share your experience for delivered orders
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center card">
          <CheckCircle className="w-12 h-12 text-green-400 mb-3" />
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">All caught up!</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">
            {pendingItems.length === 0
              ? "No delivered orders to review yet. Your reviews will appear here after delivery."
              : "You've reviewed all your delivered orders. Thank you!"}
          </p>
          <Link to="/buyer/orders" className="btn-secondary text-sm">
            View My Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {visible.length} item{visible.length !== 1 ? 's' : ''} awaiting your review
          </p>
          {visible.map(({ item, order }) => (
            <ReviewCard
              key={`${order.id}__${item.id}`}
              item={item}
              order={order}
              onReviewed={handleReviewed}
            />
          ))}
        </div>
      )}
    </div>
  )
}
