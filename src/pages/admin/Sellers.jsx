import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { CheckCircle, XCircle, Shield, ShieldOff } from 'lucide-react'
import toast from 'react-hot-toast'

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function CardSkeleton() {
  return (
    <div className="card p-5 space-y-3 animate-pulse">
      <div className="h-5 w-48 bg-zinc-200 dark:bg-zinc-700 rounded" />
      <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700 rounded" />
      <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-700 rounded" />
      <div className="flex gap-3 pt-2">
        <div className="h-9 flex-1 bg-zinc-200 dark:bg-zinc-700 rounded-xl" />
        <div className="h-9 flex-1 bg-zinc-200 dark:bg-zinc-700 rounded-xl" />
      </div>
    </div>
  )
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

export default function AdminSellers() {
  const [tab, setTab] = useState('pending')
  const [pending, setPending] = useState([])
  const [approved, setApproved] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [confirmReject, setConfirmReject] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('*, profiles!stores_seller_id_fkey(full_name, city, phone)')
        .order('created_at', { ascending: false })
      if (error) throw error

      const allStores = data || []
      setPending(allStores.filter(s => !s.is_approved))
      setApproved(allStores.filter(s => s.is_approved))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function approveSeller(store) {
    const { error: storeErr } = await supabase.from('stores').update({ is_approved: true }).eq('id', store.id)
    const { error: profileErr } = await supabase.from('profiles').update({ is_approved: true }).eq('id', store.seller_id)
    if (storeErr || profileErr) {
      toast.error('❌ Failed to approve seller')
      return
    }
    const updated = { ...store, is_approved: true }
    setPending(prev => prev.filter(s => s.id !== store.id))
    setApproved(prev => [updated, ...prev])
    toast.success('✅ Seller approved! They can now list products.')
  }

  async function rejectSeller(store) {
    const { error: storeErr } = await supabase.from('stores').delete().eq('id', store.id)
    const { error: profileErr } = await supabase.from('profiles').delete().eq('id', store.seller_id)
    if (storeErr || profileErr) {
      toast.error('❌ Failed to reject seller')
      return
    }
    setPending(prev => prev.filter(s => s.id !== store.id))
    setConfirmReject(null)
    toast.success('✅ Seller rejected and removed')
  }

  async function revokeApproval(store) {
    const { error: storeErr } = await supabase.from('stores').update({ is_approved: false }).eq('id', store.id)
    const { error: profileErr } = await supabase.from('profiles').update({ is_approved: false }).eq('id', store.seller_id)
    if (storeErr || profileErr) {
      toast.error('❌ Failed to revoke approval')
      return
    }
    const updated = { ...store, is_approved: false }
    setApproved(prev => prev.filter(s => s.id !== store.id))
    setPending(prev => [updated, ...prev])
    toast.success('✅ Seller approval revoked')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Seller Management</h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Review and approve seller applications</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-fit">
        <button
          onClick={() => setTab('pending')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'pending'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Pending Approval
          {!loading && pending.length > 0 && (
            <span className="ml-2 bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('approved')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'approved'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Approved Sellers
          {!loading && (
            <span className="ml-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs px-1.5 py-0.5 rounded-full">
              {approved.length}
            </span>
          )}
        </button>
      </div>

      {error && (
        <div className="card p-6 text-center space-y-3">
          <p className="text-zinc-500 dark:text-zinc-400">❌ {error}</p>
          <button onClick={load} className="btn-secondary text-sm">Retry</button>
        </div>
      )}

      {/* Pending tab */}
      {tab === 'pending' && !error && (
        <div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : pending.length === 0 ? (
            <div className="card py-16 text-center">
              <div className="text-5xl mb-3">🎉</div>
              <p className="font-semibold text-zinc-900 dark:text-white">All caught up!</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">No pending seller approvals</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {pending.map(store => (
                <div key={store.id} className="card p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    {store.logo_url ? (
                      <img src={store.logo_url} alt={store.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-xl shrink-0">
                        🏭
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-zinc-900 dark:text-white truncate">{store.name}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                        {store.profiles?.full_name || '—'}
                      </p>
                    </div>
                    <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium shrink-0">
                      Pending
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">City</span>
                      <span className="text-zinc-900 dark:text-white">{store.city || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">GST No.</span>
                      <span className="text-zinc-900 dark:text-white font-mono text-xs">{store.gst_number || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Phone</span>
                      <span className="text-zinc-900 dark:text-white">{store.profiles?.phone || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Registered</span>
                      <span className="text-zinc-900 dark:text-white">{fmtDate(store.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => approveSeller(store)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-500 text-white text-sm font-medium hover:bg-green-600 transition"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => setConfirmReject(store)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Approved tab */}
      {tab === 'approved' && !error && (
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-4"><TableSkeleton /></div>
          ) : approved.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-4xl mb-3">🏭</div>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">No approved sellers yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-left text-xs text-zinc-400 dark:text-zinc-500">
                    <th className="px-4 py-3 font-medium">Store</th>
                    <th className="px-4 py-3 font-medium">Owner</th>
                    <th className="px-4 py-3 font-medium">City</th>
                    <th className="px-4 py-3 font-medium">GST</th>
                    <th className="px-4 py-3 font-medium">Since</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {approved.map(store => (
                    <tr key={store.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-sm shrink-0">
                            🏭
                          </div>
                          <span className="font-medium text-zinc-900 dark:text-white">{store.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{store.profiles?.full_name || '—'}</td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{store.city || '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">{store.gst_number || '—'}</td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">{fmtDate(store.created_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => revokeApproval(store)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition"
                        >
                          <ShieldOff className="w-3.5 h-3.5" />
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Reject confirm modal */}
      {confirmReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setConfirmReject(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white text-center mb-2">Reject & Remove?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-6">
              This will permanently delete <strong>{confirmReject.name}</strong>'s store and their account. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmReject(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => rejectSeller(confirmReject)}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 transition text-sm"
              >
                Reject & Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
