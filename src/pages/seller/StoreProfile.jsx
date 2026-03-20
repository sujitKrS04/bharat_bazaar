import { useState, useEffect, useRef } from 'react'
import { Camera, Save, Store, CheckCircle, Clock, CreditCard } from 'lucide-react'
import { supabase } from '../../lib/supabase'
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

export default function StoreProfile() {
  const { user } = useAuth()
  const logoRef = useRef(null)
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    logo_url: '',
    city: '',
    state: '',
    contact_email: '',
    contact_phone: '',
    gst_number: '',
  })
  const [bank, setBank] = useState({
    account_name: '',
    account_number: '',
    ifsc_code: '',
    bank_name: '',
    branch: '',
    upi_id: '',
  })

  useEffect(() => {
    if (!user) return
    supabase.from('stores').select('*').eq('seller_id', user.id).maybeSingle()
      .then(({ data }) => {
        setStore(data)
        if (data) {
          setForm({
            name: data.name || '',
            description: data.description || '',
            logo_url: data.logo_url || '',
            city: data.city || '',
            state: data.state || '',
            contact_email: data.contact_email || '',
            contact_phone: data.contact_phone || '',
            gst_number: data.gst_number || '',
          })
          if (data.bank_details) setBank(data.bank_details)
        }
        setLoading(false)
      })
  }, [user])

  function setField(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function setBankField(k, v) { setBank(b => ({ ...b, [k]: v })) }

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Logo must be under 2MB'); return }
    setUploadingLogo(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `store-logos/${user.id}.${ext}`
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
      setForm(f => ({ ...f, logo_url: publicUrl }))
      toast.success('Logo uploaded!')
    } catch {
      toast.error('Failed to upload logo')
    } finally {
      setUploadingLogo(false)
      if (logoRef.current) logoRef.current.value = ''
    }
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error('Store name is required'); return }
    if (form.contact_phone && !/^\d{10}$/.test(form.contact_phone)) {
      toast.error('Enter valid 10-digit phone number'); return
    }
    if (form.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email)) {
      toast.error('Enter a valid email address'); return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        bank_details: bank,
        seller_id: user.id,
      }
      if (store) {
        const { error } = await supabase.from('stores').update(payload).eq('id', store.id)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from('stores').insert(payload).select().single()
        if (error) throw error
        setStore(data)
      }
      toast.success('Store profile saved!')
    } catch (err) {
      toast.error(err.message || 'Failed to save store profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-5">
        {[1,2,3].map(i => <div key={i} className="card p-6 h-32 animate-pulse bg-zinc-100 dark:bg-zinc-800" />)}
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Store Profile</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Manage your store information visible to buyers</p>
      </div>

      {/* Approval Badge */}
      {store && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${
          store.is_approved
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
            : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
        }`}>
          {store.is_approved
            ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
            : <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />}
          <div>
            <p className={`text-sm font-semibold ${store.is_approved ? 'text-green-800 dark:text-green-300' : 'text-amber-800 dark:text-amber-300'}`}>
              {store.is_approved ? 'Store Approved' : 'Pending Approval'}
            </p>
            {!store.is_approved && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Your store is under review. Admin will approve within 24–48 hours.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Logo + Name */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
          <Store className="w-4 h-4 text-brand-500" /> Store Identity
        </h2>
        <div className="flex items-center gap-5 mb-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
              {form.logo_url
                ? <img src={form.logo_url} alt="logo" className="w-full h-full object-cover" />
                : <span className="text-3xl">🏪</span>}
            </div>
            <button
              onClick={() => logoRef.current?.click()}
              disabled={uploadingLogo}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-500 hover:bg-brand-600 text-white rounded-full flex items-center justify-center shadow-md transition disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{form.name || 'Your Store'}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{uploadingLogo ? 'Uploading...' : 'Click camera to change logo (max 2MB)'}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Store Name <span className="text-red-500">*</span></label>
            <input value={form.name} onChange={e => setField('name', e.target.value)} className="input" placeholder="My Wholesale Store" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={e => setField('description', e.target.value)}
              className="input min-h-20 resize-y text-sm"
              placeholder="Tell buyers about your store, products, and what makes you unique..."
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">GST Number</label>
            <input value={form.gst_number} onChange={e => setField('gst_number', e.target.value.toUpperCase())} className="input" placeholder="22AAAAA0000A1Z5" maxLength={15} />
          </div>
        </div>
      </div>

      {/* Location & Contact */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4">Location & Contact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">City</label>
            <input value={form.city} onChange={e => setField('city', e.target.value)} className="input" placeholder="Mumbai" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">State</label>
            <select value={form.state} onChange={e => setField('state', e.target.value)} className="input">
              <option value="">Select State</option>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Contact Email (visible to buyers)</label>
            <input type="email" value={form.contact_email} onChange={e => setField('contact_email', e.target.value)} className="input" placeholder="store@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Contact Phone (visible to buyers)</label>
            <input type="tel" value={form.contact_phone} onChange={e => setField('contact_phone', e.target.value)} className="input" placeholder="9876543210" maxLength={10} />
          </div>
        </div>
      </div>

      {/* Bank Details */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-1 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-brand-500" /> Bank Account Details
        </h2>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">For manual bank transfer payments from buyers</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { key: 'account_name', label: 'Account Holder Name', placeholder: 'Ramesh Kumar' },
            { key: 'account_number', label: 'Account Number', placeholder: '1234567890' },
            { key: 'ifsc_code', label: 'IFSC Code', placeholder: 'HDFC0001234' },
            { key: 'bank_name', label: 'Bank Name', placeholder: 'HDFC Bank' },
            { key: 'branch', label: 'Branch', placeholder: 'Andheri West, Mumbai' },
            { key: 'upi_id', label: 'UPI ID (optional)', placeholder: 'seller@upi' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{f.label}</label>
              <input
                value={bank[f.key] || ''}
                onChange={e => setBankField(f.key, f.key === 'ifsc_code' ? e.target.value.toUpperCase() : e.target.value)}
                className="input"
                placeholder={f.placeholder}
              />
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : store ? 'Save Changes' : 'Create Store'}
      </button>
    </div>
  )
}
