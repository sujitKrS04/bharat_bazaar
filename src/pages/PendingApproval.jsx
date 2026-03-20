import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Mail, RefreshCw, Store } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function PendingApproval() {
  const { signOut, profile, user } = useAuth()
  const navigate = useNavigate()
  const [checking, setChecking] = useState(false)

  async function checkStatus() {
    setChecking(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('is_approved')
        .eq('id', user.id)
        .single()
      if (error) throw error
      if (data?.is_approved) {
        toast.success('✅ Your account has been approved! Welcome to BharatBazaar.')
        navigate('/seller')
      } else {
        toast('🕐 Still under review. We usually respond within 24-48 hours.', {
          duration: 4000,
          style: { background: '#f97316', color: '#fff' },
        })
      }
    } catch {
      toast.error('❌ Failed to check status. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark p-6">
      <div className="card p-8 max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-amber-500" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
          🕐 Your application is under review
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-1">
          Seller account for{' '}
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
            {profile?.company_name || 'your business'}
          </span>
          {' '}is pending admin approval.
        </p>
        <p className="text-zinc-400 dark:text-zinc-500 text-sm mb-6">
          We'll notify you within 24-48 hours. Meanwhile, explore our platform!
        </p>

        {/* Email notice */}
        <div className="bg-brand-50 dark:bg-brand-900/20 rounded-xl p-4 flex items-start gap-3 text-left mb-6">
          <Mail className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            You'll receive a notification once your account is reviewed by our team.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-8 text-left">
          {[
            { icon: '✅', text: 'Account created successfully' },
            { icon: '🔍', text: 'Admin reviewing your documents' },
            { icon: '📧', text: 'You\'ll be notified on approval' },
            { icon: '🚀', text: 'Start listing products & selling!' },
          ].map((step, i) => (
            <div key={i} className={`flex items-center gap-3 text-sm ${i < 1 ? 'text-zinc-900 dark:text-white font-medium' : i < 2 ? 'text-brand-500 font-medium' : 'text-zinc-400'}`}>
              <span className="text-base">{step.icon}</span>
              {step.text}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={checkStatus}
            disabled={checking}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking...' : 'Check Approval Status'}
          </button>

          <a
            href="/"
            className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
          >
            <Store className="w-4 h-4" />
            Explore the Platform
          </a>

          <button
            onClick={signOut}
            className="w-full py-2.5 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
