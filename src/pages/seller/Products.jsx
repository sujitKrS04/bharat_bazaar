import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Filter, Edit2, Trash2, ToggleLeft, ToggleRight,
  ChevronLeft, ChevronRight, Plus, CheckSquare, Square, X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

const STATUS_FILTER = ['all', 'active', 'inactive']
const PAGE_SIZE = 10

function fmt(n) {
  return new Intl.NumberFormat('en-IN').format(n)
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
      <div className="card w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-5">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition">
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Products() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all') // all | low | out
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState(new Set())
  const [confirm, setConfirm] = useState(null) // { message, action }

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data || []))
  }, [])

  const fetchProducts = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setSelected(new Set())
    try {
      let query = supabase
        .from('products')
        .select('id, name, images, price, mrp, moq, stock, is_active, categories(name)', { count: 'exact' })
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })

      if (search) query = query.ilike('name', `%${search}%`)
      if (catFilter) query = query.eq('category_id', catFilter)
      if (statusFilter === 'active') query = query.eq('is_active', true)
      if (statusFilter === 'inactive') query = query.eq('is_active', false)
      if (stockFilter === 'low') query = query.gt('stock', 0).lte('stock', 10)
      if (stockFilter === 'out') query = query.eq('stock', 0)

      const from = (page - 1) * PAGE_SIZE
      query = query.range(from, from + PAGE_SIZE - 1)

      const { data, count, error } = await query
      if (error) throw error
      setProducts(data || [])
      setTotal(count || 0)
    } catch (err) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [user, search, catFilter, statusFilter, stockFilter, page])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  async function toggleStatus(product) {
    const newVal = !product.is_active
    const { error } = await supabase.from('products').update({ is_active: newVal }).eq('id', product.id)
    if (error) { toast.error('Failed to update status'); return }
    setProducts(ps => ps.map(p => p.id === product.id ? { ...p, is_active: newVal } : p))
    toast.success(newVal ? 'Product activated' : 'Product deactivated')
  }

  async function deleteProduct(id) {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) { toast.error('Failed to delete product'); return }
    toast.success('Product deleted')
    fetchProducts()
  }

  async function bulkAction(action) {
    const ids = [...selected]
    if (!ids.length) return
    if (action === 'activate') {
      await supabase.from('products').update({ is_active: true }).in('id', ids)
      toast.success(`${ids.length} product(s) activated`)
    } else if (action === 'deactivate') {
      await supabase.from('products').update({ is_active: false }).in('id', ids)
      toast.success(`${ids.length} product(s) deactivated`)
    } else if (action === 'delete') {
      await supabase.from('products').delete().in('id', ids)
      toast.success(`${ids.length} product(s) deleted`)
    }
    fetchProducts()
  }

  function toggleSelect(id) {
    setSelected(s => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function toggleAll() {
    if (selected.size === products.length) setSelected(new Set())
    else setSelected(new Set(products.map(p => p.id)))
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="max-w-6xl space-y-4">
      {confirm && (
        <ConfirmDialog
          message={confirm.message}
          onConfirm={() => { confirm.action(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">My Products</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{total} product{total !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => navigate('/seller/add-product')} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search products..."
            className="input pl-9 py-2 text-sm"
          />
        </div>
        <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1) }} className="input py-2 text-sm w-auto min-w-36">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }} className="input py-2 text-sm w-auto min-w-32">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select value={stockFilter} onChange={e => { setStockFilter(e.target.value); setPage(1) }} className="input py-2 text-sm w-auto min-w-32">
          <option value="all">All Stock</option>
          <option value="low">Low Stock (≤10)</option>
          <option value="out">Out of Stock</option>
        </select>
        {(search || catFilter || statusFilter !== 'all' || stockFilter !== 'all') && (
          <button onClick={() => { setSearch(''); setCatFilter(''); setStatusFilter('all'); setStockFilter('all'); setPage(1) }}
            className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 bg-brand-50 dark:bg-brand-900/20 rounded-xl border border-brand-200 dark:border-brand-800">
          <span className="text-sm font-medium text-brand-700 dark:text-brand-300">{selected.size} selected</span>
          <div className="flex gap-2 ml-auto">
            <button onClick={() => bulkAction('activate')} className="text-xs px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg font-medium hover:bg-green-200 transition">Activate</button>
            <button onClick={() => bulkAction('deactivate')} className="text-xs px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg font-medium hover:bg-zinc-200 transition">Deactivate</button>
            <button onClick={() => setConfirm({ message: `Delete ${selected.size} product(s)? This cannot be undone.`, action: () => bulkAction('delete') })}
              className="text-xs px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg font-medium hover:bg-red-200 transition">Delete</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="p-3 w-10">
                  <button onClick={toggleAll} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                    {selected.size === products.length && products.length > 0
                      ? <CheckSquare className="w-4 h-4 text-brand-500" />
                      : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400 w-14">Image</th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Name</th>
                <th className="p-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Category</th>
                <th className="p-3 text-right font-medium text-zinc-500 dark:text-zinc-400">Price</th>
                <th className="p-3 text-right font-medium text-zinc-500 dark:text-zinc-400">MOQ</th>
                <th className="p-3 text-right font-medium text-zinc-500 dark:text-zinc-400">Stock</th>
                <th className="p-3 text-center font-medium text-zinc-500 dark:text-zinc-400">Active</th>
                <th className="p-3 text-center font-medium text-zinc-500 dark:text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="p-3">
                        <div className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-zinc-400">
                    <div className="text-3xl mb-2">📦</div>
                    No products found.
                    <button onClick={() => navigate('/seller/add-product')} className="block mx-auto mt-2 text-brand-500 hover:underline text-sm">
                      Add your first product
                    </button>
                  </td>
                </tr>
              ) : products.map(product => (
                <tr key={product.id} className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition ${selected.has(product.id) ? 'bg-brand-50/50 dark:bg-brand-900/10' : ''}`}>
                  <td className="p-3">
                    <button onClick={() => toggleSelect(product.id)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                      {selected.has(product.id)
                        ? <CheckSquare className="w-4 h-4 text-brand-500" />
                        : <Square className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                      {product.images?.[0]
                        ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-lg">📦</div>}
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="font-medium text-zinc-900 dark:text-white text-sm line-clamp-1">{product.name}</p>
                  </td>
                  <td className="p-3 text-zinc-500 dark:text-zinc-400 text-xs">{product.categories?.name || '—'}</td>
                  <td className="p-3 text-right text-zinc-900 dark:text-white font-semibold text-sm">₹{fmt(product.price)}</td>
                  <td className="p-3 text-right text-zinc-500 dark:text-zinc-400 text-sm">{product.moq}</td>
                  <td className="p-3 text-right">
                    <span className={`text-xs font-medium ${product.stock === 0 ? 'text-red-500' : product.stock <= 10 ? 'text-amber-500' : 'text-green-500'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button onClick={() => toggleStatus(product)} className="transition">
                      {product.is_active
                        ? <ToggleRight className="w-7 h-7 text-brand-500" />
                        : <ToggleLeft className="w-7 h-7 text-zinc-300 dark:text-zinc-600" />}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => navigate(`/seller/add-product/${product.id}`)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 transition"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirm({ message: `Delete "${product.name}"? This cannot be undone.`, action: () => deleteProduct(product.id) })}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Showing {(page-1)*PAGE_SIZE + 1}–{Math.min(page*PAGE_SIZE, total)} of {total}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i+1)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition ${page === i+1 ? 'bg-brand-500 text-white' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}>
                  {i+1}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
