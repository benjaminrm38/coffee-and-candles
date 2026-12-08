import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { store } from '../data/index.js'
import { isSupabaseConfigured } from '../lib/supabase.js'

const AuthContext = createContext(null)
const MODERATOR_EMAILS = ['benjaminrm38@gmail.com']

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const userId = session?.user?.id ?? null

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return undefined }
    let active = true
    store.auth
      .getSession()
      .then((s) => {
        if (active) setSession(s)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    const off = store.auth.onAuthChange((s) => active && setSession(s))
    return () => {
      active = false
      off()
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      setProfile(null)
      return undefined
    }
    let active = true
    store.profiles
      .get(userId)
      .then((p) => active && setProfile(p))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [userId])

  const signIn = useCallback((email, password, captchaToken) => store.auth.signIn(email, password, captchaToken), [])
  const signUp = useCallback((email, password, captchaToken) => store.auth.signUp(email, password, captchaToken), [])
  const signOut = useCallback(() => store.auth.signOut(), [])
  const requestPasswordReset = useCallback((email, captchaToken) => store.auth.requestPasswordReset(email, captchaToken), [])
  const updatePassword = useCallback((password) => store.auth.updatePassword(password), [])

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, profile, setProfile, loading, isModerator: MODERATOR_EMAILS.includes(String(session?.user?.email ?? '').trim().toLowerCase()), signIn, signUp, signOut, requestPasswordReset, updatePassword }),
    [session, profile, loading, signIn, signUp, signOut, requestPasswordReset, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
