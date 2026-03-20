import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { Search, Trash2, UserX, UserCheck, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-14 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
      ))}
    </div>
  )
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [viewUser, setViewUser] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setUsers(data || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = users.filter(u => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    const q = search.toLowerCase()
    const matchSearch = !q || u.full_name?.toLowerCase().includes(q) || u.city?.toLowerCase().includes(q)
    return matchRole && matchSearch
  })

  async function toggleSuspend(user) {
    const newVal = !user.is_approved
    const { error } = await supabase.from('profiles').update({ is_approved: newVal }).eq('id', user.id)
    if (error) { toast.error('❌ Failed to update user status'); return }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_approved: newVal } : u))
    toast.success(newVal ? '✅ User account restored' : '✅ User account suspended')
  }

  async function deleteUser(id) {
    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (error) { toast.error('❌ Failed to delete user'); return }
    setUsers(prev => prev.filter(u => u.id !== id))
    setConfirmDelete(null)
    toast.success('✅ User deleted successfully')
  }

  const roleBadge = (role) => {
    const map = {
      admin: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
      seller: 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400',
      buyer: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    }
    return map[role] || 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">User Management</h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Manage all platform users</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            className="input pl-9 h-10"
            placeholder="Search by name or city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'admin', 'seller', 'buyer'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition capitalize ${
                roleFilter === r
                  ? 'bg-brand-500 text-white'
                  : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {loading ? '...' : `${filtered.length} users`}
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
            <div className="text-4xl mb-3">👤</div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-left text-xs text-zinc-400 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filtered.map(user => (
                  <tr key={user.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300 shrink-0">
                          {user.full_name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="font-medium text-zinc-900 dark:text-white">{user.full_name || '—'}</div>
                          <div className="text-xs text-zinc-400 font-mono">{user.id.slice(-8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{user.city || '—'}</td>
                    <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">{fmtDate(user.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        user.is_approved
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {user.is_approved ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewUser(user)}
                          title="View profile"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleSuspend(user)}
                          title={user.is_approved ? 'Suspend' : 'Restore'}
                          className={`p-1.5 rounded-lg transition ${
                            user.is_approved
                              ? 'text-zinc-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                              : 'text-zinc-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                          }`}
                        >
                          {user.is_approved ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setConfirmDelete(user)}
                          title="Delete user"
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

      {/* View user modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setViewUser(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-2xl font-bold text-brand-600 dark:text-brand-400">
                {viewUser.full_name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{viewUser.full_name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleBadge(viewUser.role)}`}>{viewUser.role}</span>
              </div>
            </div>
            <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <div className="flex justify-between"><span>City</span><span className="text-zinc-900 dark:text-white">{viewUser.city || '—'}</span></div>
              <div className="flex justify-between"><span>State</span><span className="text-zinc-900 dark:text-white">{viewUser.state || '—'}</span></div>
              <div className="flex justify-between"><span>GST</span><span className="text-zinc-900 dark:text-white">{viewUser.gst_number || '—'}</span></div>
              <div className="flex justify-between"><span>Phone</span><span className="text-zinc-900 dark:text-white">{viewUser.phone || '—'}</span></div>
              <div className="flex justify-between"><span>Joined</span><span className="text-zinc-900 dark:text-white">{fmtDate(viewUser.created_at)}</span></div>
              <div className="flex justify-between"><span>Status</span>
                <span className={viewUser.is_approved ? 'text-green-500' : 'text-red-500'}>
                  {viewUser.is_approved ? 'Active' : 'Suspended'}
                </span>
              </div>
            </div>
            <button onClick={() => setViewUser(null)} className="btn-secondary w-full">Close</button>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">Delete User?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Are you sure you want to delete <strong>{confirmDelete.full_name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => deleteUser(confirmDelete.id)}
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
