import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, User, Building2, Mail, Phone, MapPin, Lock, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import AuthBrandPanel from '../../components/AuthBrandPanel'

const CITIES = [
  'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata',
  'Hyderabad', 'Pune', 'Surat', 'Jaipur', 'Ahmedabad',
]

const ROLE_CARDS = [
  {
    id: 'admin',
    emoji: '🛡️',
    title: 'Admin',
    subtitle: 'Invite-only access',
    disabled: true,
  },
  {
    id: 'seller',
    emoji: '🏭',
    title: 'Seller / Supplier',
    subtitle: 'List & manage products',
    disabled: false,
  },
  {
    id: 'buyer',
    emoji: '🛒',
    title: 'Buyer / Retailer',
    subtitle: 'Browse & place orders',
    disabled: false,
  },
]

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    gstNumber: '',
  })

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.city) {
      toast.error('Please select your city.')
      return
    }
    setLoading(true)
    try {
      const data = await signUp(
        form.email,
        form.password,
        role,
        form.fullName,
        form.companyName,
        form.phone,
        form.city,
        role === 'seller' ? form.gstNumber : undefined,
      )
      if (role === 'seller') {
        toast.success('Account created! Awaiting admin approval.')
        navigate('/pending')
      } else if (data?.session) {
        // Email confirmation is disabled — session is live, go straight to dashboard
        toast.success('Account created successfully!')
        navigate('/dashboard-redirect')
      } else {
        // Email confirmation is enabled — no active session yet
        toast.success(
          'Account created! Please check your email to confirm before signing in.',
          { duration: 7000 }
        )
        navigate('/login')
      }
    } catch (err) {
      const msg = err.message || ''
      if (
        err.status === 429 ||
        msg.toLowerCase().includes('rate limit') ||
        msg.toLowerCase().includes('too many')
      ) {
        toast.error(
          'Too many sign-up attempts. Please wait a few minutes and try again.',
          { duration: 6000 }
        )
      } else {
        toast.error(msg || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <AuthBrandPanel />

      {/* Right: Form */}
      <div className="flex items-center justify-center p-8 bg-white dark:bg-zinc-900 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <span className="text-2xl">🏪</span>
            <span className="font-bold text-xl text-brand-600 dark:text-brand-400">BharatBazaar</span>
          </div>

          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-1">Create account</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">
            Join thousands of businesses on BharatBazaar
          </p>

          {/* Role selector */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {ROLE_CARDS.map(card => (
              <button
                key={card.id}
                type="button"
                disabled={card.disabled}
                onClick={() => !card.disabled && setRole(card.id)}
                className={[
                  'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-center',
                  card.disabled
                    ? 'border-zinc-100 dark:border-zinc-800 opacity-40 cursor-not-allowed'
                    : role === card.id
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                    : 'border-zinc-200 dark:border-zinc-700 hover:border-brand-300 dark:hover:border-brand-700 cursor-pointer',
                ].join(' ')}
              >
                <span className="text-xl">{card.emoji}</span>
                <span className={`text-xs font-semibold ${role === card.id && !card.disabled ? 'text-brand-600 dark:text-brand-400' : 'text-zinc-700 dark:text-zinc-300'}`}>
                  {card.title}
                </span>
                <span className="text-[10px] text-zinc-400 leading-tight">{card.subtitle}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Rahul Sharma"
                  required
                  className="input pl-10"
                />
              </div>
            </div>

            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Company Name</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Sharma Enterprises Pvt. Ltd."
                  required
                  className="input pl-10"
                />
              </div>
            </div>

            {/* Email + Phone */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@co.com"
                    required
                    className="input pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    required
                    className="input pl-10"
                  />
                </div>
              </div>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <select
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  className="input pl-10 appearance-none"
                >
                  <option value="">Select city…</option>
                  {CITIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* GST — seller only */}
            <AnimatePresence>
              {role === 'seller' && (
                <motion.div
                  key="gst"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    GST Number <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      name="gstNumber"
                      value={form.gstNumber}
                      onChange={handleChange}
                      placeholder="22AAAAA0000A1Z5"
                      className="input pl-10 uppercase"
                      maxLength={15}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  className="input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {role === 'seller' && (
              <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2">
                Seller accounts require admin approval before you can list products.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed !mt-4"
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
