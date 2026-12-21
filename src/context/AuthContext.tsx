import React, { useEffect, useState, useCallback } from 'react'
import { supabase } from '../api/supabase'
import { usersApi } from '../api/endpoints'
import { AuthContext } from './AuthContextDefinition'
import type { UserProfile } from '../types/api'

export { AuthContext } from './AuthContextDefinition'
export type { AuthContextType } from './AuthContextDefinition'

const DEV_STORAGE_KEY = 'gre_dev_token'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const devBypassEnabled = import.meta.env.VITE_DEV_BYPASS_TOKEN === 'true' || Boolean(import.meta.env.VITE_DEV_BYPASS_TOKEN)

  const fetchProfile = useCallback(async (authToken: string) => {
    try {
      const profile = await usersApi.getMe(authToken)
      setUserProfile(profile)
      if (profile?.email) {
        setUserEmail(profile.email)
      }
    } catch (err) {
      console.error('Failed to fetch user profile /me:', err)
      setUserProfile(null)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function initAuth() {
      // 1. Check Dev Bypass Session Storage first
      if (devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin') {
        if (isMounted) {
          setToken('dev-admin')
          setUserEmail('dev-admin@grb.local')
          await fetchProfile('dev-admin')
          setIsLoading(false)
        }
        return
      }

      // 2. Check Supabase Session
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session && isMounted) {
          const accessToken = session.access_token
          setToken(accessToken)
          setUserEmail(session.user?.email || null)
          await fetchProfile(accessToken)
        }
      } catch (err) {
        console.error('Error fetching Supabase session:', err)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }

      // 3. Listen to Supabase Auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!isMounted) return
        if (session) {
          if (!(devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin')) {
            const accessToken = session.access_token
            setToken(accessToken)
            setUserEmail(session.user?.email || null)
            await fetchProfile(accessToken)
          }
        } else {
          if (!(devBypassEnabled && sessionStorage.getItem(DEV_STORAGE_KEY) === 'dev-admin')) {
            setToken(null)
            setUserEmail(null)
            setUserProfile(null)
          }
        }
      })

      return () => {
        isMounted = false
        subscription.unsubscribe()
      }
    }

    initAuth()
  }, [devBypassEnabled, fetchProfile])

  const refreshProfile = async () => {
    if (token) {
      await fetchProfile(token)
    }
  }

  const loginWithSupabase = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      throw error
    }
    if (data.session) {
      sessionStorage.removeItem(DEV_STORAGE_KEY)
      const accessToken = data.session.access_token
      setToken(accessToken)
      setUserEmail(data.session.user?.email || email)
      await fetchProfile(accessToken)
    }
  }

  const loginAsDevAdmin = () => {
    if (!devBypassEnabled) {
      throw new Error('Dev bypass token mode is not enabled in environment config.')
    }
    sessionStorage.setItem(DEV_STORAGE_KEY, 'dev-admin')
    setToken('dev-admin')
    setUserEmail('dev-admin@grb.local')
    fetchProfile('dev-admin')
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
    setUserProfile(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        userEmail,
        userProfile,
        isAuthenticated: Boolean(token),
        isLoading,
        loginWithSupabase,
        loginAsDevAdmin,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}


