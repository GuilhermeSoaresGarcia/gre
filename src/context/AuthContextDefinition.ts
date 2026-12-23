import { createContext } from 'react'
import type { UserProfile } from '../types/api'

export interface AuthContextType {
  token: string | null
  userEmail: string | null
  userProfile: UserProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  loginWithSupabase: (email: string, password: string) => Promise<void>
  loginAsDevAdmin: () => void
  loginAsDevUser: (email: string) => void
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

