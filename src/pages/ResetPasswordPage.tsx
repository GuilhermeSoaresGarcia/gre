import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../api/supabase'
import { KeyRound, Lock, ArrowLeft, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react'
import styles from './ResetPasswordPage.module.css'

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isValidSession, setIsValidSession] = useState<boolean | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    async function checkRecoverySession() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session && isMounted) {
          setIsValidSession(true)
          return
        }
      } catch {
        // ignore
      }

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (!isMounted) return
        if (event === 'PASSWORD_RECOVERY' || session) {
          setIsValidSession(true)
        }
      })

      const timer = setTimeout(() => {
        if (isMounted && isValidSession === null) {
          setIsValidSession(false)
        }
      }, 1200)

      return () => {
        isMounted = false
        clearTimeout(timer)
        subscription.unsubscribe()
      }
    }

    checkRecoverySession()
  }, [isValidSession])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (password.length < 6) {
      setError('A nova senha deve ter no mínimo 6 caracteres.')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }

    setIsSubmitting(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError

      setSuccess('Senha atualizada com sucesso!')
      setTimeout(() => {
        navigate('/admin', { replace: true })
      }, 1500)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Falha ao atualizar a senha.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <main className={styles.resetMain}>
      <div className={styles.resetWrapper}>
        <div className={styles.backLinkWrapper}>
          <Link to="/login" className={styles.backLink}>
            <ArrowLeft size={16} />
            Retornar ao Login
          </Link>
        </div>

        <div className={`retro-card ${styles.resetCard}`}>
          <div className={styles.cardHeader}>
            <ShieldCheck size={32} className={styles.headerIcon} />
            <h1 className={styles.title}>Redefinição de Senha</h1>
            <p className={styles.subtitle}>Insira sua nova senha para acessar a conta</p>
          </div>

          {error && (
            <div className={styles.errorBox}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className={styles.successBox}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {isValidSession === null ? (
            <div className={styles.loadingState}>
              <p>Verificando sessão de recuperação...</p>
            </div>
          ) : isValidSession === false ? (
            <div className={styles.invalidSessionContainer}>
              <div className={styles.errorBox}>
                <AlertCircle size={18} />
                <span>Link de recuperação inválido ou expirado.</span>
              </div>
              <p className={styles.invalidText}>
                Para redefinir sua senha, solicite um novo link de recuperação a partir da página de login.
              </p>
              <Link to="/login" className={`retro-button ${styles.submitButton}`}>
                Solicitar novo link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="password">
                  <KeyRound size={14} />
                  Nova Senha (min. 6 caracteres)
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className={styles.input}
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">
                  <Lock size={14} />
                  Confirmar Nova Senha
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className={styles.input}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || Boolean(success)}
                className={`retro-button ${styles.submitButton}`}
              >
                {isSubmitting ? 'Atualizando...' : 'Atualizar Senha'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}

