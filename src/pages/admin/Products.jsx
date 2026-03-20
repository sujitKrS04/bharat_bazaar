import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { Search, Trash2, ToggleLeft, ToggleRight, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

function fmtINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-16 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
      ))}
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [{ data: prods, error: pErr }, { data: cats, error: cErr }] = await Promise.all([
        supabase
          .from('products')
          .select('*, categories(name), stores(name), profiles!products_seller_id_fkey(full_name)')
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('id, name').order('name'),
      ])
      if (pErr) throw pErr
      if (cErr) throw cErr
      setProducts(prods || [])
      setCategories(cats || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !q || p.name?.toLowerCase().includes(q) || p.stores?.name?.toLowerCase().includes(q)
    const matchCat = catFilter === 'all' || p.category_id === catFilter
    const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? p.is_active : !p.is_active)
    return matchSearch && matchCat && matchStatus
  })

  async function toggleActive(product) {
    const newVal = !product.is_active
    const { error } = await supabase.from('products').update({ is_active: newVal }).eq('id', product.id)
    if (error) { toast.error('❌ Failed to update product'); return }
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_active: newVal } : p))
    toast.success(newVal ? '✅ Product activated' : '✅ Product deactivated')
  }

  async function deleteProduct(id) {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) { toast.error('❌ Failed to delete product'); return }
    setProducts(prev => prev.filter(p => p.id !== id))
    setConfirmDelete(null)
    toast.success('✅ Product deleted')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Product Management</h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">All products across all sellers</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            className="input pl-9 h-10"
            placeholder="Search product or store..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
          className="input h-10 w-auto min-w-36"
        >
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input h-10 w-auto min-w-32"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {loading ? '...' : `${filtered.length} products`}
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
            <div className="text-4xl mb-3">📦</div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[750px]">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-left text-xs text-zinc-400 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Seller</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filtered.map(product => (
                  <tr key={product.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-lg shrink-0">📦</div>
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-900 dark:text-white truncate max-w-[180px]">{product.name}</div>
                          <div className="text-xs text-zinc-400">MOQ: {product.moq} {product.unit}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-zinc-900 dark:text-white">{product.stores?.name || '—'}</div>
                      <div className="text-xs text-zinc-400">{product.profiles?.full_name || ''}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{product.categories?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-900 dark:text-white">{fmtINR(product.price)}</div>
                      {product.mrp > product.price && (
                        <div className="text-xs text-zinc-400 line-through">{fmtINR(product.mrp)}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={product.stock < 10 ? 'text-red-500' : 'text-zinc-900 dark:text-white'}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        product.is_active
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleActive(product)}
                          title={product.is_active ? 'Deactivate' : 'Activate'}
                          className={`p-1.5 rounded-lg transition ${
                            product.is_active
                              ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                              : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          {product.is_active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                        </button>
                        <button
                          onClick={() => setConfirmDelete(product)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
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
        )}
      </div>

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">Delete Product?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Delete <strong>{confirmDelete.name}</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => deleteProduct(confirmDelete.id)}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 transition text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
