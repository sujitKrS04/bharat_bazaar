import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (!error && data) setProfile(data)
  }

  useEffect(() => {
    // IMPORTANT: keep this callback synchronous AND defer any Supabase DB calls
    // with setTimeout. In supabase-js v2, signInWithPassword acquires an internal
    // lock and notifies subscribers while holding it. Even a fire-and-forget
    // Promise can interact with the Web Locks API inside that window and deadlock
    // the signIn call (button stuck at "Signing in…"). setTimeout defers the
    // profile fetch to the next macrotask, after the lock is fully released.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        if (!session?.user) {
          setProfile(null)
          setLoading(false)
          return
        }
        // Defer profile fetch to the next macrotask so the auth lock is
        // released before any new Supabase request is initiated.
        setTimeout(() => {
          fetchProfile(session.user.id).finally(() => setLoading(false))
        }, 0)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(email, password, role, fullName, companyName, phone, city, gstNumber) {
    // Pass all profile fields as user metadata.
    // A PostgreSQL trigger (002_auth_trigger.sql) picks them up and inserts
    // the profiles row with SECURITY DEFINER, bypassing RLS.
    // This avoids the "violates row-level security" error that occurs when
    // there is no active session yet (e.g. email confirmation is enabled).
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          full_name: fullName,
          company_name: companyName,
          phone,
          city,
          gst_number: gstNumber || null,
        },
      },
    })
    if (error) throw error
    if (!data.user) throw new Error('User creation failed')
    // Explicitly upsert the profile after signUp() resolves, using the returned
    // user.id. When email confirmation is disabled, supabase.auth.signUp() returns
    // an active session, so this upsert runs under the authenticated user's RLS context.
    // The DB trigger is the primary mechanism; this upsert is a safety net.
    await supabase.from('profiles').upsert(
      {
        id: data.user.id,
        role,
        full_name: fullName,
        company_name: companyName,
        phone,
        city,
        gst_number: gstNumber || null,
        is_approved: role === 'buyer',
      },
      { onConflict: 'id' }
    )
    return data
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) throw error
    return data
  }

  async function resendConfirmation(email) {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) throw error
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setProfile(null)
  }

  const value = { user, profile, loading, signUp, signIn, signInWithGoogle, signOut, resendConfirmation }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
