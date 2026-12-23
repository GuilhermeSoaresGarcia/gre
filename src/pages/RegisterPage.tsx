import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../api/supabase'
import { usersApi } from '../api/endpoints'
import { resizeAvatarImage } from '../utils/avatarResizer'
import { User, Mail, Lock, FileText, Image as ImageIcon, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import styles from './RegisterPage.module.css'

export const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null)
  const [avatarContentType, setAvatarContentType] = useState<string | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const devBypassEnabled =
    import.meta.env.VITE_DEV_BYPASS_TOKEN === 'true' ||
    Boolean(import.meta.env.VITE_DEV_BYPASS_TOKEN)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { base64Data, contentType, previewDataUrl } = await resizeAvatarImage(file)
      setAvatarBase64(base64Data)
      setAvatarContentType(contentType)
      setAvatarPreview(previewDataUrl)
      setError(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao processar a imagem.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)
    setIsSubmitting(true)
    try {
      if (devBypassEnabled) {
        const devToken = 'dev-user.' + btoa(email.trim().toLowerCase()).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
        await usersApi.register({ email, password, username, bio: bio || undefined, avatarBase64: avatarBase64 || undefined, avatarContentType: avatarContentType || undefined }, devToken)
        setSuccessMessage('Cadastro realizado! Conta criada com status PENDING (aguardando aprovação).')
        setTimeout(() => navigate('/login'), 4000)
        return
      }

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password })
      if (signUpError) throw signUpError
      const session = signUpData.session
      const accessToken = session?.access_token
      if (!accessToken) {
        setSuccessMessage('Conta criada! Verifique seu e-mail para confirmação.')
        setIsSubmitting(false)
        return
      }
      await usersApi.register({ email, password, username, bio: bio || undefined, avatarBase64: avatarBase64 || undefined, avatarContentType: avatarContentType || undefined }, accessToken)
      setSuccessMessage('Cadastro realizado! Conta criada com status PENDING (aguardando aprovação).')
      setTimeout(() => navigate('/login'), 4000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className={styles.registerMain}>
      <div className={styles.registerWrapper}>
        <div className={styles.backLinkWrapper}>
          <Link to="/login" className={styles.backLink}><ArrowLeft size={16} /> Retornar ao Login</Link>
        </div>
        <div className={`retro-card ${styles.registerCard}`}>
          <div className={styles.cardHeader}>
            <User size={32} className={styles.headerIcon} />
            <h1 className={styles.title}>Registro de Novo Colaborador</h1>
            <p className={styles.subtitle}>Crie sua conta de revisor</p>
          </div>
          {error && <div className={styles.errorBox}><AlertCircle size={18} /><span>{error}</span></div>}
          {successMessage && <div className={styles.successBox}><CheckCircle2 size={18} /><span>{successMessage}</span></div>}
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="username"><User size={14} /> Nome de Usuário (username)</label>
              <input id="username" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="retro_reviewer" required className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="email"><Mail size={14} /> E-mail</label>
              <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="password"><Lock size={14} /> Senha</label>
              <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="bio"><FileText size={14} /> Bio (opcional)</label>
              <textarea id="bio" value={bio} onChange={e => setBio(e.target.value)} placeholder="Sua bio..." rows={3} className={styles.textarea} />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="avatar"><ImageIcon size={14} /> Avatar (256x256px)</label>
              <div className={styles.avatarUploadRow}>
                <input id="avatar" type="file" accept="image/png, image/jpeg" onChange={handleAvatarChange} className={styles.fileInput} />
                <div className={styles.avatarPreviewContainer}>
                  {avatarPreview ? <img src={avatarPreview} alt="Preview" className={styles.avatarPreview} /> : <div className={styles.avatarPlaceholder}>Sem Avatar</div>}
                </div>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting} className={`retro-button ${styles.submitButton}`}>
              {isSubmitting ? 'Cadastrando...' : 'Registrar Conta'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
