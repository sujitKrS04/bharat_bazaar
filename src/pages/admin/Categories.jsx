import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

const EMOJI_OPTIONS = ['🍎','🥦','🌾','🧴','🏠','👗','📱','🔧','🚗','🎓','💊','🏋️','🌿','🐟','🍳','🌸','🧳','⚡','🎨','🏭']

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-14 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
      ))}
    </div>
  )
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [productCounts, setProductCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editId, setEditId] = useState(null)
  const [editData, setEditData] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [newCat, setNewCat] = useState({ name: '', slug: '', icon: '🏷️' })
  const [adding, setAdding] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [{ data: cats, error: catErr }, { data: prods, error: prodErr }] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('products').select('category_id'),
      ])
      if (catErr) throw catErr
      if (prodErr) throw prodErr
      setCategories(cats || [])
      const counts = {}
      ;(prods || []).forEach(p => { counts[p.category_id] = (counts[p.category_id] || 0) + 1 })
      setProductCounts(counts)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function addCategory() {
    if (!newCat.name.trim()) { toast.error('❌ Category name is required'); return }
    const slug = newCat.slug || slugify(newCat.name)
    const { data, error } = await supabase
      .from('categories')
      .insert({ name: newCat.name.trim(), slug, icon: newCat.icon })
      .select()
      .single()
    if (error) { toast.error('❌ Failed to add category'); return }
    setCategories(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
    setNewCat({ name: '', slug: '', icon: '🏷️' })
    setAdding(false)
    toast.success('✅ Category added successfully!')
  }

  function startEdit(cat) {
    setEditId(cat.id)
    setEditData({ name: cat.name, slug: cat.slug, icon: cat.icon })
  }

  async function saveEdit() {
    if (!editData.name.trim()) { toast.error('❌ Name is required'); return }
    const { error } = await supabase
      .from('categories')
      .update({ name: editData.name, slug: editData.slug || slugify(editData.name), icon: editData.icon })
      .eq('id', editId)
    if (error) { toast.error('❌ Failed to update category'); return }
    setCategories(prev =>
      prev.map(c => c.id === editId ? { ...c, ...editData, slug: editData.slug || slugify(editData.name) } : c)
        .sort((a, b) => a.name.localeCompare(b.name))
    )
    setEditId(null)
    toast.success('✅ Category updated')
  }

  async function deleteCategory(cat) {
    if ((productCounts[cat.id] || 0) > 0) {
      toast.error('❌ Cannot delete category with products. Move or delete products first.')
      setConfirmDelete(null)
      return
    }
    const { error } = await supabase.from('categories').delete().eq('id', cat.id)
    if (error) { toast.error('❌ Failed to delete category'); return }
    setCategories(prev => prev.filter(c => c.id !== cat.id))
    setConfirmDelete(null)
    toast.success('✅ Category deleted')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Category Management</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Manage product categories</p>
        </div>
        <button
          onClick={() => setAdding(v => !v)}
          className="flex items-center gap-2 btn-primary text-sm px-4 py-2.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Add category form */}
      {adding && (
        <div className="card p-5 space-y-4 border-2 border-brand-200 dark:border-brand-800">
          <h3 className="font-semibold text-zinc-900 dark:text-white">New Category</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Icon picker */}
            <div className="relative">
              <label className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 block">Icon</label>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(showEmojiPicker === 'new' ? null : 'new')}
                className="w-full h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-2xl flex items-center justify-center hover:border-brand-400 transition focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {newCat.icon}
              </button>
              {showEmojiPicker === 'new' && (
                <div className="absolute top-full left-0 mt-1 z-10 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 shadow-lg grid grid-cols-5 gap-1 w-48">
                  {EMOJI_OPTIONS.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => { setNewCat(p => ({ ...p, icon: emoji })); setShowEmojiPicker(null) }}
                      className="text-2xl hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg p-1 transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 block">Name *</label>
              <input
                className="input h-10"
                placeholder="e.g. Electronics"
                value={newCat.name}
                onChange={e => setNewCat(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 block">Slug</label>
              <input
                className="input h-10 font-mono text-sm"
                placeholder="auto-generated"
                value={newCat.slug}
                onChange={e => setNewCat(p => ({ ...p, slug: slugify(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setAdding(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
            <button onClick={addCategory} className="btn-primary text-sm px-4 py-2">Add Category</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        {error ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-zinc-500 dark:text-zinc-400">❌ {error}</p>
            <button onClick={load} className="btn-secondary text-sm">Retry</button>
          </div>
        ) : loading ? (
          <div className="p-4"><TableSkeleton /></div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">🏷️</div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-4">No categories yet</p>
            <button onClick={() => setAdding(true)} className="btn-primary text-sm px-4 py-2">Add First Category</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-left text-xs text-zinc-400 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Icon</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 font-medium">Products</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {categories.map(cat => (
                  <tr key={cat.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                    <td className="px-4 py-3">
                      {editId === cat.id ? (
                        <div className="relative">
                          <button
                            onClick={() => setShowEmojiPicker(showEmojiPicker === cat.id ? null : cat.id)}
                            className="text-2xl hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg p-1 transition"
                          >
                            {editData.icon}
                          </button>
                          {showEmojiPicker === cat.id && (
                            <div className="absolute top-full left-0 mt-1 z-10 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 shadow-lg grid grid-cols-5 gap-1 w-48">
                              {EMOJI_OPTIONS.map(emoji => (
                                <button
                                  key={emoji}
                                  onClick={() => { setEditData(p => ({ ...p, icon: emoji })); setShowEmojiPicker(null) }}
                                  className="text-2xl hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg p-1 transition"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-2xl">{cat.icon}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editId === cat.id ? (
                        <input
                          className="input h-9 text-sm"
                          value={editData.name}
                          onChange={e => setEditData(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))}
                        />
                      ) : (
                        <span className="font-medium text-zinc-900 dark:text-white">{cat.name}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editId === cat.id ? (
                        <input
                          className="input h-9 text-sm font-mono"
                          value={editData.slug}
                          onChange={e => setEditData(p => ({ ...p, slug: slugify(e.target.value) }))}
                        />
                      ) : (
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{cat.slug}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-medium ${(productCounts[cat.id] || 0) > 0 ? 'text-zinc-900 dark:text-white' : 'text-zinc-400'}`}>
                        {productCounts[cat.id] || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {editId === cat.id ? (
                          <>
                            <button
                              onClick={saveEdit}
                              className="p-1.5 rounded-lg text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditId(null)}
                              className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(cat)}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setConfirmDelete(cat)}
                              disabled={(productCounts[cat.id] || 0) > 0}
                              title={(productCounts[cat.id] || 0) > 0 ? 'Cannot delete category with products' : 'Delete'}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">Delete Category?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Delete <strong>{confirmDelete.icon} {confirmDelete.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => deleteCategory(confirmDelete)}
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
