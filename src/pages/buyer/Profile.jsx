import { useState, useRef } from 'react'
import { Camera, Save, Lock, Eye, EyeOff, User } from 'lucide-react'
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

export default function Profile() {
  const { user, profile } = useAuth()
  const fileRef = useRef(null)
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    company_name: profile?.company_name || '',
    phone: profile?.phone || '',
    city: profile?.city || '',
    state: profile?.state || '',
    gst_number: profile?.gst_number || '',
  })

  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false })
  const [changingPw, setChangingPw] = useState(false)

  function setField(k, v) {
    setForm(f => ({ ...f, [k]: v }))
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return }
    setUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `avatars/${user.id}.${ext}`
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
      if (upErr) throw upErr
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
      setAvatarUrl(publicUrl)
      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
      toast.success('Profile photo updated!')
    } catch (err) {
      toast.error('Failed to upload photo')
    } finally {
      setUploading(false)
    }
  }

  async function handleSave() {
    if (!form.full_name.trim()) { toast.error('Name is required'); return }
    if (form.phone && !/^\d{10}$/.test(form.phone)) { toast.error('Enter valid 10-digit phone'); return }
    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update(form)
        .eq('id', user.id)
      if (error) throw error
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePassword() {
    if (!pwForm.newPw) { toast.error('Enter a new password'); return }
    if (pwForm.newPw.length < 8) { toast.error('Password must be at least 8 characters'); return }
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    setChangingPw(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwForm.newPw })
      if (error) throw error
      toast.success('Password changed successfully!')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (err) {
      toast.error(err.message || 'Failed to change password')
    } finally {
      setChangingPw(false)
    }
  }

  const initial = form.full_name?.[0]?.toUpperCase() || 'B'

  return (
    <div className="max-w-2xl space-y-6">
      <div className="mb-2">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">My Profile</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Manage your account details and preferences
        </p>
      </div>

      {/* Avatar */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-brand-500" /> Profile Photo
        </h2>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-green-700 dark:text-green-400">{initial}</span>
              )}
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-500 hover:bg-brand-600 text-white rounded-full flex items-center justify-center shadow-md transition disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <p className="font-semibold text-zinc-900 dark:text-white">{form.full_name || 'Buyer'}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{user?.email}</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
              {uploading ? 'Uploading...' : 'Click the camera icon to change photo (max 2MB)'}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              value={form.full_name}
              onChange={e => setField('full_name', e.target.value)}
              className="input"
              placeholder="Ramesh Kumar"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Company / Business</label>
            <input
              value={form.company_name}
              onChange={e => setField('company_name', e.target.value)}
              className="input"
              placeholder="ABC Traders"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setField('phone', e.target.value)}
              className="input"
              placeholder="9876543210"
              maxLength={10}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">City</label>
            <input
              value={form.city}
              onChange={e => setField('city', e.target.value)}
              className="input"
              placeholder="Mumbai"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">State</label>
            <select
              value={form.state}
              onChange={e => setField('state', e.target.value)}
              className="input"
            >
              <option value="">Select State</option>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              GST Number <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <input
              value={form.gst_number}
              onChange={e => setField('gst_number', e.target.value.toUpperCase())}
              className="input"
              placeholder="22AAAAA0000A1Z5"
              maxLength={15}
            />
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-3">
            <strong>Email:</strong> {user?.email} <span className="ml-1">(cannot be changed)</span>
          </p>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand-500" /> Change Password
        </h2>
        <div className="space-y-4">
          {[
            { key: 'newPw', label: 'New Password', placeholder: 'Minimum 8 characters' },
            { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{label}</label>
              <div className="relative">
                <input
                  type={showPw[key] ? 'text' : 'password'}
                  value={pwForm[key]}
                  onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))}
                  className="input pr-10"
                  placeholder={placeholder}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => ({ ...s, [key]: !s[key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showPw[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
          {pwForm.newPw && pwForm.confirm && pwForm.newPw !== pwForm.confirm && (
            <p className="text-xs text-red-500">Passwords do not match</p>
          )}
          <button
            onClick={handleChangePassword}
            disabled={changingPw || !pwForm.newPw || !pwForm.confirm}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Lock className="w-4 h-4" />
            {changingPw ? 'Changing...' : 'Change Password'}
          </button>
        </div>
      </div>
    </div>
  )
}
