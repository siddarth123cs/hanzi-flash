import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

/**
 * useAuth — wraps Supabase auth session.
 * Returns { user, loading, signUp, signIn, signOut, error }
 */
export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(email, password) {
    setError(null)
    const { error: err } = await supabase.auth.signUp({ email, password })
    if (err) setError(err.message)
    return !err
  }

  async function signIn(email, password) {
    setError(null)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) setError(err.message)
    return !err
  }

  async function signOut() {
    setError(null)
    await supabase.auth.signOut()
  }

  return { user, loading, signUp, signIn, signOut, error, setError }
}
