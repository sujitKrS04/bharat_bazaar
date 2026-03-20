import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, SlidersHorizontal, X, Star, ShoppingCart, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCart } from '../../store/cartStore'
import toast from 'react-hot-toast'

const PER_PAGE = 20  // Fill multiple complete rows before pagination

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
]

function StarDisplay({ rating, count }) {
  const r = Math.round(rating || 0)
  return (
    <span className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={`w-3 h-3 ${i <= r ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'}`}
        />
      ))}
      {count != null && <span className="text-xs text-zinc-400 ml-0.5">({count})</span>}
    </span>
  )
}

function QtyModal({ product, onClose, onAdd }) {
  const [qty, setQty] = useState(product.moq || 1)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="card p-6 w-80 mx-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-white">{product.name}</h3>
            <p className="text-sm text-brand-500 font-bold mt-0.5">₹{product.price} / {product.unit || 'piece'}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Quantity
          </label>
          <input
            type="number"
            min={product.moq || 1}
            value={qty}
            onChange={e => setQty(Math.max(1, Number(e.target.value)))}
            className="input"
          />
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1.5">
            Minimum order: {product.moq || 1} {product.unit || 'units'}
          </p>
          {qty < (product.moq || 1) && (
            <p className="text-xs text-red-500 mt-1">Quantity must be at least {product.moq} units</p>
          )}
        </div>
        <button
          onClick={() => { onAdd(qty); onClose() }}
          disabled={qty < (product.moq || 1)}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [showQty, setShowQty] = useState(false)

  const img = product.images?.[0]
  const discount = product.mrp && product.mrp > product.price
    ? Math.round((1 - product.price / product.mrp) * 100)
    : null

  function handleAdd(qty) {
    addToCart(product, qty)
  }

  return (
    <>
      {showQty && (
        <QtyModal
          product={product}
          onClose={() => setShowQty(false)}
          onAdd={handleAdd}
        />
      )}
      <div className="card overflow-hidden flex flex-col h-full">
        <div
          className="relative h-44 bg-zinc-100 dark:bg-zinc-800 cursor-pointer overflow-hidden"
          onClick={() => navigate(`/buyer/product/${product.id}`)}
        >
          {img ? (
            <img
              src={img}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl text-zinc-300 dark:text-zinc-700">
              📦
            </div>
          )}
          {discount && (
            <span className="absolute top-2 left-2 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-lg font-semibold">
              {discount}% off
            </span>
          )}
          <span className="absolute top-2 right-2 text-xs bg-white/90 dark:bg-zinc-900/90 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded-lg font-medium">
            {product.categories?.name || 'Other'}
          </span>
        </div>

        <div className="p-3 flex flex-col flex-1">
          <p
            className="text-sm font-semibold text-zinc-900 dark:text-white line-clamp-2 mb-2 leading-snug cursor-pointer hover:text-brand-500 transition"
            onClick={() => navigate(`/buyer/product/${product.id}`)}
          >
            {product.name}
          </p>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-lg font-bold text-brand-500">
              ₹{new Intl.NumberFormat('en-IN').format(product.price)}
            </span>
            <span className="text-xs text-zinc-400">/ {product.unit || 'piece'}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-xs text-zinc-400 line-through">
                ₹{new Intl.NumberFormat('en-IN').format(product.mrp)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-xs bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-medium">
              Min. {product.moq} units
            </span>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            {product.stores?.name || 'Store'}{product.stores?.city ? `, ${product.stores.city}` : ''}
          </p>

          <StarDisplay rating={0} />

          <div className="flex gap-2 mt-3">
            <button
              onClick={() => setShowQty(true)}
              className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <Link
              to={`/buyer/product/${product.id}`}
              className="btn-secondary text-xs py-2 px-3"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

function FilterSidebar({ filters, setFilters, categories, cities, onClear, onClose }) {
  return (
    <aside className="w-full lg:w-56 shrink-0 space-y-5">
      {onClose && (
        <div className="flex items-center justify-between lg:hidden">
          <h3 className="font-semibold text-zinc-900 dark:text-white">Filters</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>
      )}

      {/* Search */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
            className="input pl-9 text-sm"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">Categories</label>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {categories.map(c => (
            <label key={c.id} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.categories.includes(c.id)}
                onChange={e => setFilters(f => ({
                  ...f,
                  page: 1,
                  categories: e.target.checked
                    ? [...f.categories, c.id]
                    : f.categories.filter(id => id !== c.id),
                }))}
                className="w-4 h-4 accent-brand-500 rounded"
              />
              <span className="text-sm text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition">
                {c.icon} {c.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">
          Price Range
        </label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.priceMin}
              onChange={e => setFilters(f => ({ ...f, priceMin: Number(e.target.value), page: 1 }))}
              className="input text-sm py-1.5"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.priceMax}
              onChange={e => setFilters(f => ({ ...f, priceMax: Number(e.target.value), page: 1 }))}
              className="input text-sm py-1.5"
            />
          </div>
          <input
            type="range"
            min={0}
            max={100000}
            step={500}
            value={filters.priceMax || 100000}
            onChange={e => setFilters(f => ({ ...f, priceMax: Number(e.target.value), page: 1 }))}
            className="w-full accent-brand-500"
          />
          <div className="flex justify-between text-xs text-zinc-400">
            <span>₹0</span><span>₹1,00,000</span>
          </div>
        </div>
      </div>

      {/* MOQ */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">
          MOQ (Max)
        </label>
        <input
          type="range"
          min={1}
          max={1000}
          value={filters.moqMax || 1000}
          onChange={e => setFilters(f => ({ ...f, moqMax: Number(e.target.value), page: 1 }))}
          className="w-full accent-brand-500"
        />
        <div className="flex justify-between text-xs text-zinc-400 mt-1">
          <span>1</span><span>Up to {filters.moqMax || 1000} units</span>
        </div>
      </div>

      {/* City */}
      {cities.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">City</label>
          <select
            value={filters.city}
            onChange={e => setFilters(f => ({ ...f, city: e.target.value, page: 1 }))}
            className="input text-sm"
          >
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {/* Sort */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 uppercase tracking-wide">Sort By</label>
        <select
          value={filters.sort}
          onChange={e => setFilters(f => ({ ...f, sort: e.target.value, page: 1 }))}
          className="input text-sm"
        >
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <button onClick={onClear} className="w-full btn-secondary text-sm py-2">
        Clear Filters
      </button>
    </aside>
  )
}

const DEFAULT_FILTERS = {
  search: '',
  categories: [],
  priceMin: 0,
  priceMax: 0,
  moqMax: 1000,
  city: '',
  sort: 'newest',
  page: 1,
}

export default function Catalogue() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState([])
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const searchTimer = useRef(null)

  // Debounce search
  useEffect(() => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setDebouncedSearch(filters.search)
    }, 300)
    return () => clearTimeout(searchTimer.current)
  }, [filters.search])

  // Load categories + cities once
  useEffect(() => {
    supabase.from('categories').select('id, name, icon').order('name').then(({ data }) => {
      setCategories(data || [])
    })
    supabase.from('stores').select('city').eq('is_approved', true).then(({ data }) => {
      const unique = [...new Set((data || []).map(s => s.city).filter(Boolean))].sort()
      setCities(unique)
    })
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [debouncedSearch, filters.categories, filters.priceMin, filters.priceMax, filters.moqMax, filters.city, filters.sort, filters.page])

  async function fetchProducts() {
    setLoading(true)
    try {
      let query = supabase
        .from('products')
        .select(`
          *, categories(id, name, icon),
          stores!inner(id, name, city, is_approved)
        `, { count: 'exact' })
        .eq('is_active', true)
        .eq('stores.is_approved', true)

      if (debouncedSearch) {
        query = query.or(`name.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%`)
      }
      if (filters.categories.length > 0) {
        query = query.in('category_id', filters.categories)
      }
      if (filters.priceMin > 0) {
        query = query.gte('price', filters.priceMin)
      }
      if (filters.priceMax > 0) {
        query = query.lte('price', filters.priceMax)
      }
      if (filters.moqMax < 1000) {
        query = query.lte('moq', filters.moqMax)
      }
      if (filters.city) {
        query = query.eq('stores.city', filters.city)
      }

      switch (filters.sort) {
        case 'price_asc': query = query.order('price', { ascending: true }); break
        case 'price_desc': query = query.order('price', { ascending: false }); break
        default: query = query.order('created_at', { ascending: false })
      }

      const from = (filters.page - 1) * PER_PAGE
      query = query.range(from, from + PER_PAGE - 1)

      const { data, count, error } = await query
      if (error) throw error
      setProducts(data || [])
      setTotal(count || 0)
    } catch (err) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.ceil(total / PER_PAGE)

  function clearFilters() {
    setFilters(DEFAULT_FILTERS)
  }

  const activeFilterCount = [
    filters.search,
    ...filters.categories,
    filters.priceMin > 0,
    filters.priceMax > 0,
    filters.moqMax < 1000,
    filters.city,
  ].filter(Boolean).length

  return (
    <div className="w-full">
      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full bg-white dark:bg-zinc-900 p-5 overflow-y-auto border-r border-zinc-100 dark:border-zinc-800">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              categories={categories}
              cities={cities}
              onClear={clearFilters}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Browse Products</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {loading ? 'Loading...' : `${total.toLocaleString()} products found`}
          </p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="lg:hidden flex items-center gap-2 btn-secondary text-sm py-2 relative"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-brand-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Desktop Sidebar - Sticky */}
        <div className="hidden lg:block">
          <div className="sticky top-6 h-fit">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              categories={categories}
              cities={cities}
              onClear={clearFilters}
            />
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="h-80 bg-zinc-100 dark:bg-zinc-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">No products found</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Try adjusting your filters or search term</p>
              <button onClick={clearFilters} className="btn-primary text-sm">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 mb-6">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1 flex-wrap">
                  <button
                    onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                    disabled={filters.page === 1}
                    className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const p = totalPages <= 7 ? i + 1 :
                      filters.page <= 4 ? i + 1 :
                      filters.page >= totalPages - 3 ? totalPages - 6 + i :
                      filters.page - 3 + i
                    return (
                      <button
                        key={p}
                        onClick={() => setFilters(f => ({ ...f, page: p }))}
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition ${
                          filters.page === p
                            ? 'bg-brand-500 text-white'
                            : 'border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  })}
                  <button
                    onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                    disabled={filters.page === totalPages}
                    className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
