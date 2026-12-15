import React, { useEffect, useState } from 'react'
import { supabase } from '../api/supabase'
import { AuthContext } from './AuthContextDefinition'

export { AuthContext } from './AuthContextDefinition'
export type { AuthContextType } from './AuthContextDefinition'

const DEV_STORAGE_KEY = 'gre_dev_token'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const devBypassEnabled = import.meta.env.VITE_DEV_BYPASS_TOKEN === 'true' || Boolean(import.meta.env.VITE_DEV_BYPASS_TOKEN)

  useEffect(() => {
    let isMounted = true

    async function initAuth() {
      // 1. Check Dev Bypass Session Storage first
      if (devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin') {
        if (isMounted) {
          setToken('dev-admin')
          setUserEmail('dev-admin@local.test')
          setIsLoading(false)
        }
        return
      }

      // 2. Check Supabase Session
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session && isMounted) {
          setToken(session.access_token)
          setUserEmail(session.user?.email || null)
        }
      } catch (err) {
        console.error('Error fetching Supabase session:', err)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }

      // 3. Listen to Supabase Auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isMounted) return
        if (session) {
          // If dev bypass isn't actively forcing dev-admin
          if (!(devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin')) {
            setToken(session.access_token)
            setUserEmail(session.user?.email || null)
          }
        } else {
          if (!(devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin')) {
            setToken(null)
            setUserEmail(null)
          }
        }
      })

      return () => {
        isMounted = false
        subscription.unsubscribe()
      }
    }

    initAuth()
  }, [devBypassEnabled])

  const loginWithSupabase = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      throw error
    }
    if (data.session) {
      sessionStorage.removeItem(DEV_STORAGE_KEY)
      setToken(data.session.access_token)
      setUserEmail(data.session.user?.email || email)
    }
  }

  const loginAsDevAdmin = () => {
    if (!devBypassEnabled) {
      throw new Error('Dev bypass token mode is not enabled in environment config.')
    }
    sessionStorage.setItem(DEV_STORAGE_KEY, 'dev-admin')
    setToken('dev-admin')
    setUserEmail('dev-admin@local.test')
  }

  const logout = async () => {
    sessionStorage.removeItem(DEV_STORAGE_KEY)
    try {
      await supabase.auth.signOut()
    } catch {
      // ignore
    }
    setToken(null)
    setUserEmail(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        userEmail,
        isAuthenticated: Boolean(token),
        isLoading,
        loginWithSupabase,
        loginAsDevAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
