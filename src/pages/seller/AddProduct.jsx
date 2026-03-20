import { useEffect, useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Upload, X, GripVertical, Save, AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

const UNITS = ['piece', 'kg', 'litre', 'dozen', 'box', 'bundle', 'pack']
const MAX_IMAGES = 5
const MAX_SIZE = 2 * 1024 * 1024

const EMPTY = {
  name: '', category_id: '', description: '', price: '',
  mrp: '', moq: '', unit: 'piece', stock: '', tags: '', is_active: true,
}

function FieldError({ error }) {
  if (!error) return null
  return <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>
}

export default function AddProduct() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { id: editId } = useParams()
  const isEdit = Boolean(editId)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [categories, setCategories] = useState([])
  const [images, setImages] = useState([]) // [{url, path, local?}]
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dragIdx, setDragIdx] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name')
      .then(({ data }) => setCategories(data || []))
  }, [])

  useEffect(() => {
    if (!isEdit || !user) return
    supabase.from('products').select('*').eq('id', editId).eq('seller_id', user.id).single()
      .then(({ data, error }) => {
        if (error || !data) { toast.error('Product not found'); navigate('/seller/products'); return }
        setForm({
          name: data.name || '',
          category_id: data.category_id || '',
          description: data.description || '',
          price: data.price?.toString() || '',
          mrp: data.mrp?.toString() || '',
          moq: data.moq?.toString() || '',
          unit: data.unit || 'piece',
          stock: data.stock?.toString() || '',
          tags: (data.tags || []).join(', '),
          is_active: data.is_active ?? true,
        })
        setImages((data.images || []).map(url => ({ url, path: null, local: false })))
      })
  }, [editId, isEdit, user])

  function setField(k, v) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.category_id) e.category_id = 'Please select a category'
    if (!form.description.trim()) e.description = 'Description is required'
    else if (form.description.trim().length < 50) e.description = 'Description must be at least 50 characters'
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) e.price = 'Enter a valid price'
    if (form.mrp && (isNaN(form.mrp) || Number(form.mrp) < Number(form.price))) e.mrp = 'MRP must be ≥ price'
    if (!form.moq || isNaN(form.moq) || Number(form.moq) < 1) e.moq = 'MOQ must be at least 1'
    if (form.stock === '' || isNaN(form.stock) || Number(form.stock) < 0) e.stock = 'Enter valid stock quantity'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleImageSelect(e) {
    const files = Array.from(e.target.files || [])
    if (images.length + files.length > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`)
      return
    }
    const oversized = files.find(f => f.size > MAX_SIZE)
    if (oversized) { toast.error(`Each image must be under 2MB`); return }

    setUploading(true)
    try {
      const newImgs = []
      for (const file of files) {
        const ext = file.name.split('.').pop()
        const path = `products/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
        const { error } = await supabase.storage.from('product-images').upload(path, file)
        if (error) throw error
        const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(path)
        newImgs.push({ url: publicUrl, path, local: false })
      }
      setImages(prev => [...prev, ...newImgs])
    } catch (err) {
      toast.error('Failed to upload image')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function removeImage(idx) {
    const img = images[idx]
    if (img.path) {
      await supabase.storage.from('product-images').remove([img.path])
    }
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  function onDragStart(idx) { setDragIdx(idx) }
  function onDragOver(e, idx) {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    const newImgs = [...images]
    const dragged = newImgs.splice(dragIdx, 1)[0]
    newImgs.splice(idx, 0, dragged)
    setImages(newImgs)
    setDragIdx(idx)
  }
  function onDragEnd() { setDragIdx(null) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      const { data: storeData } = await supabase
        .from('stores').select('id').eq('seller_id', user.id).maybeSingle()

      const payload = {
        name: form.name.trim(),
        category_id: form.category_id || null,
        description: form.description.trim(),
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : null,
        moq: Number(form.moq),
        unit: form.unit,
        stock: Number(form.stock),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        images: images.map(i => i.url),
        is_active: form.is_active,
        seller_id: user.id,
        store_id: storeData?.id || null,
      }

      if (isEdit) {
        const { error } = await supabase.from('products').update(payload).eq('id', editId)
        if (error) throw error
        toast.success('Product updated!')
      } else {
        const { error } = await supabase.from('products').insert(payload)
        if (error) throw error
        toast.success('Product added!')
      }
      navigate('/seller/products')
    } catch (err) {
      toast.error(err.message || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/seller/products')} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
          <ArrowLeft className="w-5 h-5 text-zinc-500" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{isEdit ? 'Update product details' : 'Fill in the details below to list a new product'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-zinc-900 dark:text-white">Basic Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Product Name <span className="text-red-500">*</span></label>
              <input value={form.name} onChange={e => setField('name', e.target.value)} className="input" placeholder="e.g. Basmati Rice Premium Grade" />
              <FieldError error={errors.name} />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Category <span className="text-red-500">*</span></label>
              <select value={form.category_id} onChange={e => setField('category_id', e.target.value)} className="input">
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <FieldError error={errors.category_id} />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Unit</label>
              <select value={form.unit} onChange={e => setField('unit', e.target.value)} className="input">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Description <span className="text-red-500">*</span>
                <span className="ml-2 text-xs font-normal text-zinc-400">({form.description.length}/50 min)</span>
              </label>
              <textarea
                value={form.description}
                onChange={e => setField('description', e.target.value)}
                className="input min-h-24 resize-y"
                placeholder="Describe your product in detail — quality, origin, packaging, usage etc. (min 50 characters)"
                rows={4}
              />
              <FieldError error={errors.description} />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Tags <span className="text-zinc-400 font-normal">(comma separated)</span></label>
              <input value={form.tags} onChange={e => setField('tags', e.target.value)} className="input" placeholder="organic, bulk, wholesale" />
            </div>

            <div className="flex items-center gap-3 mt-1">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={e => setField('is_active', e.target.checked)} className="sr-only peer" />
                <div className="w-10 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500"></div>
                <span className="ml-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Active listing</span>
              </label>
            </div>
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-zinc-900 dark:text-white">Pricing & Stock</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Price / Unit (₹) <span className="text-red-500">*</span></label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={e => setField('price', e.target.value)} className="input" placeholder="0.00" />
              <FieldError error={errors.price} />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">MRP (₹)</label>
              <input type="number" min="0" step="0.01" value={form.mrp} onChange={e => setField('mrp', e.target.value)} className="input" placeholder="0.00" />
              <FieldError error={errors.mrp} />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">MOQ <span className="text-red-500">*</span></label>
              <input type="number" min="1" value={form.moq} onChange={e => setField('moq', e.target.value)} className="input" placeholder="1" />
              <FieldError error={errors.moq} />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Stock Qty <span className="text-red-500">*</span></label>
              <input type="number" min="0" value={form.stock} onChange={e => setField('stock', e.target.value)} className="input" placeholder="0" />
              <FieldError error={errors.stock} />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-zinc-900 dark:text-white">Product Images</h2>
            <span className="text-xs text-zinc-400">{images.length}/{MAX_IMAGES} · max 2MB each</span>
          </div>

          {/* Upload button */}
          {images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-500 dark:text-zinc-400 hover:border-brand-400 hover:text-brand-500 transition disabled:opacity-50 w-full justify-center"
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : `Click to upload images (${MAX_IMAGES - images.length} remaining)`}
            </button>
          )}
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageSelect} />

          {/* Previews with drag */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragOver={e => onDragOver(e, idx)}
                  onDragEnd={onDragEnd}
                  className={`relative group rounded-xl overflow-hidden border-2 transition cursor-grab active:cursor-grabbing ${
                    dragIdx === idx ? 'border-brand-400 opacity-60' : 'border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-24 object-cover" />
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 text-xs bg-brand-500 text-white px-1.5 py-0.5 rounded-md font-medium">Main</span>
                  )}
                  <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition flex gap-1">
                    <div className="p-0.5 bg-black/40 rounded text-white">
                      <GripVertical className="w-3 h-3" />
                    </div>
                    <button type="button" onClick={() => removeImage(idx)} className="p-0.5 bg-red-500 rounded text-white">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {images.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Image URLs (for reference):</p>
              {images.map((img, idx) => (
                <p key={idx} className="text-xs text-zinc-400 dark:text-zinc-500 font-mono truncate">{img.url}</p>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving || uploading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
          </button>
          <button type="button" onClick={() => navigate('/seller/products')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
