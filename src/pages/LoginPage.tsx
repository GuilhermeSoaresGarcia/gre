import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { KeyRound, Mail, Zap, ArrowLeft, AlertCircle, ShieldCheck } from 'lucide-react'
import styles from './LoginPage.module.css'

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { loginWithSupabase, loginAsDevAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const devBypassEnabled =
    import.meta.env.VITE_DEV_BYPASS_TOKEN === 'true' ||
    Boolean(import.meta.env.VITE_DEV_BYPASS_TOKEN)

  const fromPath = (location.state as { from?: { pathname: string } })?.from?.pathname || '/admin'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await loginWithSupabase(email, password)
      navigate(fromPath, { replace: true })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to authenticate with Supabase.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDevLogin = () => {
    try {
      loginAsDevAdmin()
      navigate(fromPath, { replace: true })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Dev login bypass failed.'
      setError(message)
    }
  }

  return (
    <main className={styles.loginMain}>
      <div className={styles.loginWrapper}>
        <div className={styles.backLinkWrapper}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} />
            Return to Public Archive
          </Link>
        </div>

        <div className={`retro-card ${styles.loginCard}`}>
          <div className={styles.cardHeader}>
            <ShieldCheck size={32} className={styles.headerIcon} />
            <h1 className={styles.title}>Console Admin Login</h1>
            <p className={styles.subtitle}>Enter credentials to access review management</p>
          </div>

          {error && (
            <div className={styles.errorBox}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {devBypassEnabled && (
            <div className={styles.devBypassBox}>
              <div className={styles.devBypassInfo}>
                <Zap size={18} className={styles.devIcon} />
                <div>
                  <strong>Development Mode Detected</strong>
                  <p>Bypass Supabase authentication instantly for offline local testing.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDevLogin}
                className={styles.devButton}
              >
                <Zap size={16} />
                Quick Dev Admin Login
              </button>
            </div>
          )}

          {devBypassEnabled && <div className={styles.divider}><span>OR SUPABASE AUTH</span></div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">
                <Mail size={14} />
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gamesreview.local"
                required
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password">
                <KeyRound size={14} />
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className={styles.input}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`retro-button ${styles.submitButton}`}
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In with Supabase'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
