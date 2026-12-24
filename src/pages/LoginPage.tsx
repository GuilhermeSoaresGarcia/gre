import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../api/supabase'
import { KeyRound, Mail, Zap, ArrowLeft, AlertCircle, CheckCircle2, ShieldCheck, UserPlus, HelpCircle } from 'lucide-react'
import styles from './LoginPage.module.css'

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  const { loginWithSupabase, loginAsDevAdmin, loginAsDevUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const devBypassEnabled =
    import.meta.env.VITE_DEV_BYPASS_TOKEN === 'true' ||
    Boolean(import.meta.env.VITE_DEV_BYPASS_TOKEN)

  const fromPath = (location.state as { from?: { pathname: string } })?.from?.pathname || '/admin'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)
    setIsSubmitting(true)

    try {
      if (devBypassEnabled && email.trim()) {
        loginAsDevUser(email)
        navigate(fromPath, { replace: true })
        return
      }

      await loginWithSupabase(email, password)
      navigate(fromPath, { replace: true })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Falha ao autenticar.'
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
      const message = err instanceof Error ? err.message : 'Falha no atalho de login de desenvolvedor.'
      setError(message)
    }
  }

  const handleResetPassword = async () => {
    setError(null)
    setSuccessMessage(null)
    if (!email.trim()) {
      setError('Por favor, informe seu endereço de e-mail no campo acima antes de solicitar a recuperação de senha.')
      return
    }

    setIsResetting(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) throw resetError
      setSuccessMessage('E-mail de recuperação de senha enviado com sucesso! Verifique sua caixa de entrada.')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao enviar e-mail de recuperação.'
      setError(message)
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <main className={styles.loginMain}>
      <div className={styles.loginWrapper}>
        <div className={styles.backLinkWrapper}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} />
            Retornar ao Arquivo Público
          </Link>
        </div>

        <div className={`retro-card ${styles.loginCard}`}>
          <div className={styles.cardHeader}>
            <ShieldCheck size={32} className={styles.headerIcon} />
            <h1 className={styles.title}>Login de Admin do Console</h1>
            <p className={styles.subtitle}>Insira as credenciais para acessar o gerenciamento de análises</p>
          </div>

          {error && (
            <div className={styles.errorBox}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className={styles.successBox}>
              <CheckCircle2 size={18} />
              <span>{successMessage}</span>
            </div>
          )}

          {devBypassEnabled && (
            <div className={styles.devBypassBox}>
              <div className={styles.devBypassInfo}>
                <Zap size={18} className={styles.devIcon} />
                <div>
                  <strong>Modo de Desenvolvimento Detectado</strong>
                  <p>Ignore a autenticação do Supabase instantaneamente para testes locais offline.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDevLogin}
                className={'retro-button'}
              >
                <Zap size={16} />
                Login Rápido de Dev Admin
              </button>
            </div>
          )}

          {devBypassEnabled && <div className={styles.divider}><span>OU AUTENTICAÇÃO SUPABASE</span></div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">
                <Mail size={14} />
                Endereço de E-mail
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
                Senha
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

            <div className={styles.forgotPasswordContainer}>
              <button
                type="button"
                onClick={handleResetPassword}
                disabled={isResetting}
                className={styles.forgotPasswordButton}
              >
                <HelpCircle size={13} />
                {isResetting ? 'Enviando...' : 'Esqueci minha senha'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={'retro-button'}
            >
              {isSubmitting ? 'Autenticando...' : 'Login'}
            </button>
          </form>

          <div className={styles.registerPrompt}>
            <span>Não possui uma conta de revisor?</span>
            <Link to="/register" className={styles.registerLink}>
              <UserPlus size={15} />
              Cadastre-se aqui
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}


