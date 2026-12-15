import { createContext } from 'react'

export interface AuthContextType {
  token: string | null
  userEmail: string | null
  isAuthenticated: boolean
  isLoading: boolean
  loginWithSupabase: (email: string, password: string) => Promise<void>
  loginAsDevAdmin: () => void
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
